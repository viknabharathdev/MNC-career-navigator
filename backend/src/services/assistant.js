import { browseCompanies, normalise } from './discovery.js';

const ignore = new Set(('a an and are can could do does for from have how i in is it learn learning me my of on or please should the to what where which who with would ' +
  'company companies skills skill roles role careers career resources need start nearby near salaries salary pay compensation show about find explore').split(' '));
const keyText = value => normalise(value).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const mentions = (query, value) => {
  const key = keyText(value);
  return key && (' ' + query + ' ').includes(' ' + key + ' ');
};
const formatName = record => record.name + (record.status === 'sample' ? ' (sample)' : '');

export async function recommend(catalog, message, origin, model) {
  const query = keyText(message);
  const words = [...new Set(query.split(' '))].filter(word => word && !ignore.has(word));
  const nearby = /\b(nearby|near me|around me)\b/i.test(message);
  if (nearby && !origin) return {
    mode: 'search', answer: 'Choose a starting point in Nearby companies and enable location sharing here to search within 500 km.',
    companies: [], roles: [], resources: [], sources: []
  };

  const officeMatches = office => [office.city, office.state, office.district, office.country].some(place => mentions(query, place));
  const names = catalog.companies.filter(company => mentions(query, company.name) || mentions(query, company.id));
  const namesIds = new Set(names.map(company => company.id));
  const hasPlace = catalog.companies.some(company => company.locations.some(officeMatches));
  const companies = browseCompanies(catalog, nearby ? { mode: 'nearby', origin, radius: 500 } : {})
    .filter(company => (!namesIds.size || namesIds.has(company.id)) && (!hasPlace || company.locations.some(officeMatches)));
  const officeIds = new Set(companies.flatMap(company => company.locations.filter(office => !hasPlace || officeMatches(office)).map(office => office.id)));
  const namedRoles = catalog.roles.filter(role => mentions(query, role.name));
  const officeScoped = hasPlace || nearby;
  const roles = catalog.roles.filter(role => {
    const matchesCompany = !namesIds.size || role.companies.some(company => namesIds.has(company.id));
    if (!officeScoped) return matchesCompany;
    return role.locations.some(office => officeIds.has(office.id)) ||
      (!nearby && matchesCompany && role.postingPlaces?.some(place => mentions(query, place.split(',')[0])));
  });

  const candidates = [
    ...companies.map(item => ({ kind: 'companies', item, title: item.name, context: [
      item.industry, item.headquarters, ...item.locations.map(place => place.city), ...item.roles.map(role => role.name)
    ] })),
    ...roles.map(item => ({ kind: 'roles', item, title: item.name, context: [item.department, ...item.skills,
      ...item.companies.map(company => company.name), ...(item.postingPlaces ?? [])] })),
    ...catalog.resources.map(item => ({ kind: 'resources', item, title: item.title, context: [item.provider, ...item.skills] }))
  ].map(candidate => ({
    ...candidate, key: candidate.kind + ':' + candidate.item.id,
    score: words.reduce((total, word) => total + (mentions(keyText(candidate.title), word) ? 4 :
      mentions(keyText(candidate.context.join(' ')), word) ? 1 : 0), 0)
  })).sort((a, b) => b.score - a.score);
  const desired = /\b(learn|learning|course|courses|tutorial|resources)\b/i.test(message) ? 'resources'
    : /\b(skill|skills|salary|salaries|pay|compensation|role|roles|experience)\b/i.test(message) ? 'roles' : 'companies';
  const scoped = namesIds.size || hasPlace || nearby;
  const matched = candidates.filter(candidate => candidate.score > 0 ||
    candidate.kind === desired && (!words.length || scoped && desired === 'companies'));
  let selected = matched;
  let mode = 'search';
  if (model && matched.length) {
    try {
      const sent = matched.slice(0, 20);
      const byKey = new Map(sent.map(candidate => [candidate.key, candidate]));
      const keys = await model(message, sent.map(({ key, title, context }) => ({ key, title, context })));
      const ranked = [...new Set(keys)].map(key => byKey.get(key)).filter(Boolean);
      if (ranked.length) {
        selected = ranked;
        mode = 'bedrock';
      }
    } catch {
      // Catalogue search remains available when inference fails.
    }
  }
  const results = Object.fromEntries(['companies', 'roles', 'resources'].map(kind => [
    kind, selected.filter(candidate => candidate.kind === kind).slice(0, 4).map(({ item }) => item)
  ]));
  const sources = new Map();
  const addSource = source => { if (source?.url) sources.set(source.url, source); };
  for (const company of results.companies) company.sources.filter(source => source.status === 'verified').forEach(addSource);
  for (const item of [...results.roles, ...results.resources]) addSource(item.source);

  const parts = [];
  if (results.companies.length) parts.push('Companies to explore: ' + results.companies.map(company =>
    formatName(company) + (nearby ? ' (about ' + Math.round(company.distanceKm) + ' km away)' : '')
  ).join(', ') + '.');
  const role = results.roles[0];
  if (role?.skills.length) parts.push(formatName(role) + ' includes skills such as ' + role.skills.slice(0, 4).join(', ') + '.');
  const verifiedRole = results.roles.find(item => item.status === 'verified' && namedRoles.includes(item));
  if (verifiedRole?.postingPlaces?.length) {
    parts.push('The employer posting lists ' + verifiedRole.postingPlaces.join(' and ') + '.');
  }
  if (verifiedRole && /\b(experience|qualification|qualifications|education|degree|responsibilities|duties)\b/i.test(message)) {
    parts.push(verifiedRole.description);
    if (/\bexperience\b/i.test(message)) parts.push('Experience for this role: ' + verifiedRole.experience);
    if (/\b(qualification|qualifications|education|degree)\b/i.test(message)) {
      parts.push('Education for this role: ' + verifiedRole.education);
    }
  }
  if (/\b(salary|salaries|pay|package|compensation)\b/i.test(message)) {
    const salaryRole = namedRoles.length === 1 && namedRoles[0].status === 'verified' ? namedRoles[0] : undefined;
    const salary = salaryRole?.salaries.find(band => band.status === 'verified' && band.source &&
      officeIds.has(band.locationId));
    if (salary) {
      const evidence = salary.evidenceKind === 'employer-published' ? 'an employer-published range' : 'a third-party estimate';
      parts.push(salaryRole.name + ' at ' + salary.companyName + ' in ' + salary.city + ' has ' + evidence + ' of ' +
        salary.currency + ' ' + salary.min + '–' + salary.max + ' ' + salary.unit + ' (' + salary.experience + ')' +
        (salary.publishedAt ? ', published ' + salary.publishedAt : '') + '.');
      addSource({ label: 'Compensation source', url: salary.source, verifiedAt: salary.verifiedAt });
    } else {
      const localRequest = nearby || catalog.companies.some(company => company.locations.some(office =>
        [office.city, office.state, office.district, office.postalCode].some(place => place !== office.country && mentions(query, place))));
      const programme = localRequest ? [] : salaryRole?.programmeCompensation?.filter(band =>
        !namesIds.size || namesIds.has(band.companyId)) ?? [];
      if (programme.length) {
        const published = Map.groupBy(programme, band => JSON.stringify([band.companyId, band.country]));
        for (const bands of published.values()) {
          const first = bands[0];
          parts.push(first.companyName + ' published these ' + first.country + '-wide programme ranges: ' +
            bands.map(band => band.qualification + ', ' + band.experience + ': ' + band.currency + ' ' +
              band.min.toFixed(2) + '–' + band.max.toFixed(2) + ' ' + band.unit).join('; ') +
            '. The publication provides no office-specific range.');
          bands.forEach(band => addSource(band.source));
        }
      } else {
        parts.push('Salary for that role and office is not publicly available from the catalogue sources.');
      }
    }
  }
  if (results.resources.length) {
    const resource = results.resources[0];
    parts.push('For general learning, see ' + resource.title + (resource.status === 'sample' ? ' (link pending verification)' : '') + '.');
  }
  const links = {
    companies: results.companies.map(({ id, name, status }) => ({ id, name, status })),
    roles: results.roles.map(({ id, name, status }) => ({ id, name, status })),
    resources: results.resources.map(({ id, title, url, status }) => ({ id, title, url, status }))
  };
  return {
    mode, ...links, sources: [...sources.values()], answer: parts.length ? parts.join(' ') :
      'The catalogue has no matching records. Try a company, city, career role or skill by name.'
  };
}
