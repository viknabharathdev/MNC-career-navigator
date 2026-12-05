import { createHash } from 'node:crypto';
import { distanceKm } from '../utils/geo.js';

export const radii = [25, 50, 100, 250, 500];
export const salaryBands = ['Under 3', '3-5', '5-8', '8-12', '12-20', '20-30', '30+'];
export const normalise = value => String(value ?? '').normalize('NFKD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();
const matches = (value, target) => !target || normalise(value) === normalise(target);
const values = items => [...new Set(items.filter(Boolean))].sort((a, b) => a.localeCompare(b));
const qualificationValue = label => 'edu-' + createHash('sha256').update(normalise(label)).digest('hex');

export function withDistances(offices, origin) {
  return origin ? offices.map(office => ({
    ...office,
    distanceKm: Number.isFinite(office.lat) && Number.isFinite(office.lng)
      ? distanceKm(origin.lat, origin.lng, office.lat, office.lng) : null
  })).sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity)) : offices;
}

function salaryMatches(band, key) {
  const index = salaryBands.indexOf(key);
  const thresholds = [0, 3, 5, 8, 12, 20, 30, Infinity];
  return band.currency === 'INR' && normalise(band.unit) === 'lpa' &&
    band.max >= thresholds[index] && band.min < thresholds[index + 1];
}

export function browseCompanies(catalog, filters) {
  const results = [];
  const search = normalise(filters.q);
  const roleFilters = ['role', 'department', 'skill', 'experience', 'qualification', 'salary'].some(key => filters[key]);
  for (const company of catalog.companies) {
    if (!matches(company.type, filters.type) || !matches(company.industry, filters.industry) ||
        !matches(company.status, filters.status)) continue;
    let offices = withDistances(company.locations, filters.origin).filter(office =>
      (filters.mode !== 'india' || office.country === 'India') &&
      (filters.mode !== 'nearby' || office.distanceKm != null && office.distanceKm <= filters.radius) &&
      ['country', 'state', 'district', 'city'].every(key => matches(office[key], filters[key]))
    );
    if (roleFilters) {
      const roles = company.roles.filter(role =>
        matches(role.name, filters.role) && matches(role.department, filters.department) &&
        (!filters.skill || role.skills.some(skill => matches(skill, filters.skill))) &&
        (!filters.qualification || qualificationValue(role.education) === filters.qualification) &&
        (!filters.experience || matches(role.level, filters.experience) || matches(role.experience, filters.experience))
      );
      offices = offices.filter(office => roles.some(role => filters.salary
        ? role.salaries.some(band => band.locationId === office.id && salaryMatches(band, filters.salary))
        : role.locations.some(place => place.id === office.id)));
    }
    if (!offices.length) continue;
    if (search && !normalise([
      company.name, company.description, company.industry, ' ' + company.type, company.headquarters, ...company.products,
      ...offices.flatMap(office => [office.city, office.state, office.country]),
      ...company.roles.filter(role => role.locations.some(place => offices.some(office => office.id === place.id)))
        .flatMap(role => [role.name, role.department, ...role.skills])
    ].join(' ')).includes(search)) continue;
    results.push({ ...company, locations: offices, ...(filters.origin && { distanceKm: offices[0].distanceKm }) });
  }
  return filters.origin ? results.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity)) : results;
}

export function catalogueFilters({companies, roles}, { mode, country, state, district } = {}) {
  const offices = companies.flatMap(company => company.locations);
  const regional = offices.filter(office => matches(office.country, mode === 'india' ? 'India' : country));
  const inState = regional.filter(office => matches(office.state, state));
  const inDistrict = inState.filter(office => matches(office.district, district));
  const salaryRanges = companies.flatMap(company => company.roles.flatMap(role => role.salaries));
  return {
    countries: values(offices.map(office => office.country)),
    states: values(regional.map(office => office.state)),
    districts: values(inState.map(office => office.district)),
    cities: values(inDistrict.map(office => office.city)),
    industries: values(companies.map(company => company.industry)),
    types: values(companies.map(company => company.type)),
    statuses: values(companies.map(company => company.status)),
    departments: values(roles.map(role => role.department)),
    roles: values(roles.map(role => role.name)),
    skills: values(roles.flatMap(role => role.skills)),
    experiences: values(roles.flatMap(role => [role.level, role.experience])),
    qualifications: [...new Map(values(roles.map(role => role.education)).map(label => [qualificationValue(label), label])).entries()]
      .map(([value, label]) => ({ value, label })),
    salaries: salaryBands.filter(key => salaryRanges.some(band => salaryMatches(band, key)))
  };
}

const cityAliases = {
  Bengaluru: 'Bangalore 560001', Mumbai: 'Bombay 400001', Delhi: 'New Delhi 110001',
  Hyderabad: '500001', Chennai: 'Madras 600001', Pune: '411001', Kolkata: 'Calcutta 700001',
  Gurugram: 'Gurgaon 122001', Noida: '201301', Kochi: 'Cochin 682001', Mysuru: 'Mysore 570001'
};

export async function findLocations(catalog, query, lookupPlace) {
  const key = normalise(query);
  const postalQuery = /^[0-9]{6}$/.test(key);
  const offices = new Map();
  for (const office of catalog.companies.flatMap(company => company.locations)) {
    if (!Number.isFinite(office.lat) || !Number.isFinite(office.lng)) continue;
    const fields = [office.city, office.district, office.state, office.country, office.address, office.postalCode];
    if (office.status === 'sample') fields.push(cityAliases[office.city]);
    if (postalQuery && office.status === 'verified' ? normalise(office.postalCode) !== key : !normalise(fields.join(' ')).includes(key)) continue;
    const locationKey = [office.city, office.state, office.country, postalQuery && office.postalCode].join('|');
    if (!offices.has(locationKey) || office.status === 'verified') offices.set(locationKey, office);
  }
  if (offices.size) return [...offices.values()].slice(0, 12).map(({ city, state, district, country, lat, lng, postalCode }) =>
    ({ name: city, city, state, district, country, lat, lng, postalCode }));
  return lookupPlace ? lookupPlace(query) : [];
}
