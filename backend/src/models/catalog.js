// Table names are fixed. All query values are bound by the underlying driver.
const relatedTables = [
  'company_locations', 'company_products', 'company_contacts', 'company_sources', 'data_sources',
  'roles', 'departments', 'role_details', 'skills', 'role_skills', 'resource_skills',
  'learning_resources', 'company_roles', 'role_locations', 'salary_ranges', 'career_paths', 'programme_compensation',
  'catalogue_industries'
];

const byId = items => new Map(items.map(item => [item.id, item]));
function groups(items, key) {
  const index = new Map();
  for (const item of items) {
    const id = item[key];
    if (!index.has(id)) index.set(id, []);
    index.get(id).push(item);
  }
  return id => index.get(id) ?? [];
}

function publicUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

async function readCatalog(db) {
  const includeSamples = db.includeSamples ?? db.mode === 'sample';
  const [companyRows, ...related] = await Promise.all([
    db.query(`SELECT id, name, description, classification, founded, headquarters, website,
      linkedin, data_status, logo_png IS NOT NULL AS has_logo, industry_id
      FROM companies WHERE data_status IN (?, ?, ?) ORDER BY name`, ['sample', 'verified', 'archived']),
    ...relatedTables.map(table => db.query(`SELECT * FROM ${table}`))
  ]);
  const tables = Object.fromEntries(relatedTables.map((table, index) => [table, related[index]]));
  // Resolve the definer view separately. TiDB 8.5.6 rechecks base-table privileges when it joins it.
  const industries = byId(tables.catalogue_industries);
  const rawSources = byId(tables.data_sources);
  const verifiedSource = id => {
    const source = rawSources.get(id);
    const url = publicUrl(source?.url);
    if (source?.data_status === 'verified' && source.verified_at && url) {
      return { label: source.label, url, verifiedAt: source.verified_at, status: 'verified' };
    }
    return undefined;
  };

  const companySources = groups(tables.company_sources, 'company_id');
  const archived = new Set(companyRows.filter(row => row.data_status === 'archived').map(row => row.id));
  const companies = companyRows.flatMap(row => {
    if (archived.has(row.id) || !industries.has(row.industry_id)) return [];
    const links = companySources(row.id);
    const evidence = links.map(link => verifiedSource(link.source_id)).filter(Boolean);
    if (row.data_status === 'verified' && evidence.length) return [{ ...row, status: 'verified', evidence }];
    if (!includeSamples) return [];
    return [{ ...row, status: 'sample', evidence: links.flatMap(({ source_id }) => {
      const source = rawSources.get(source_id);
      const url = publicUrl(source?.url);
      return url ? [{ label: source.label, url, status: 'sample' }] : [];
    }) }];
  });
  const companyLookup = byId(companies);

  const locations = byId(tables.company_locations.flatMap(row => {
    const company = companyLookup.get(row.company_id);
    if (!company) return [];
    const addressSource = verifiedSource(row.address_source_id);
    const coordinateSource = verifiedSource(row.coordinate_source_id);
    const verified = company.status === 'verified' && Boolean(addressSource && row.street_address?.trim());
    const mapped = row.lat != null && row.lng != null && (!verified || Boolean(coordinateSource));
    if (!verified && company.status === 'verified') return [];
    return [{
      id: row.id, companyId: row.company_id, city: row.city, state: row.state, district: row.district,
      country: row.country, lat: mapped ? Number(row.lat) : null, lng: mapped ? Number(row.lng) : null, status: verified ? 'verified' : 'sample',
      ...(verified && { address: row.street_address, postalCode: row.postal_code, addressSource, coordinateSource: mapped ? coordinateSource : undefined })
    }];
  }));

  const skills = byId(tables.skills);
  const resourceSkills = groups(tables.resource_skills, 'resource_id');
  const resources = tables.learning_resources.flatMap(row => {
    const source = verifiedSource(row.source_id);
    const url = publicUrl(row.url);
    return url && (source || includeSamples) ? [{
      id: row.id, title: row.title, provider: row.provider, url, level: row.level_name,
      cost: row.cost, certification: row.certification, status: source ? 'verified' : 'sample', source,
      skills: resourceSkills(row.id).map(link => skills.get(link.skill_id).name)
    }] : [];
  });

  const departments = byId(tables.departments);
  const roleSkills = groups(tables.role_skills, 'role_id');
  const roleDetails = groups(tables.role_details, 'role_id');
  const roleOffices = groups(tables.role_locations, 'role_id');
  const careerPaths = groups(tables.career_paths, 'role_id');
  const roleCompanies = groups(tables.company_roles, 'role_id');
  const roleSalaries = groups(tables.salary_ranges, 'role_id');
  const programmeBands = groups(tables.programme_compensation, 'role_id');
  const roles = tables.roles.flatMap(row => {
    const source = verifiedSource(row.source_id);
    if (!source && !includeSamples) return [];
    const affiliations = roleCompanies(row.id);
    if (affiliations.length && affiliations.every(link => archived.has(link.company_id))) return [];
    const required = roleSkills(row.id).map(link => skills.get(link.skill_id).name);
    const details = roleDetails(row.id).sort((a, b) => a.position_no - b.position_no);
    const detailList = type => details.filter(detail => detail.detail_type === type).map(detail => detail.detail);
    const offices = roleOffices(row.id).flatMap(link => {
      const office = locations.get(link.location_id);
      if (!office) return [];
      const evidence = verifiedSource(link.source_id);
      if (office.status === 'verified' && (!source || !evidence)) return [];
      return [{ ...office, roleSource: evidence }];
    });
    const officeLookup = byId(offices);
    const associated = new Set(offices.map(office => office.companyId));
    const salaries = roleSalaries(row.id).flatMap(band => {
      const office = officeLookup.get(band.location_id);
      if (!office) return [];
      const evidence = verifiedSource(band.source_id);
      const verified = office.status === 'verified' && Boolean(source && office.roleSource && evidence && band.data_status === 'verified' &&
        ['employer-published', 'third-party-estimate'].includes(band.evidence_kind));
      if (!verified && (!includeSamples || office.status === 'verified')) return [];
      return [{
        companyId: band.company_id, companyName: companyLookup.get(band.company_id).name, locationId: office.id,
        city: office.city, country: office.country, min: Number(band.min_amount), max: Number(band.max_amount),
        currency: band.currency, unit: band.unit, experience: band.experience, status: verified ? 'verified' : 'sample',
        evidenceKind: verified ? band.evidence_kind : null,
        source: verified ? evidence.url : null, verifiedAt: verified ? evidence.verifiedAt : null,
        publishedAt: verified ? band.published_at : null
      }];
    });
    return [{
      id: row.id, name: row.name, description: row.description, department: departments.get(row.department_id).name,
      level: row.level_name, experience: row.experience, education: row.education, skills: required,
      responsibilities: detailList('responsibilities'), softSkills: detailList('softSkills'), certifications: detailList('certifications'),
      postingPlaces: source ? detailList('postingPlace') : [],
      publishedAt: source ? detailList('publishedAt')[0] : undefined,
      progression: careerPaths(row.id)
        .sort((a, b) => (a.position_no ?? Infinity) - (b.position_no ?? Infinity))
        .map(link => link.next_role),
      companies: affiliations.flatMap(link => {
        const company = companyLookup.get(link.company_id);
        if (!company) return [];
        const companyRoleSource = verifiedSource(link.source_id);
        return associated.has(company.id) || company.status === 'verified' && source && companyRoleSource
          ? [{ id: company.id, name: company.name, source: companyRoleSource }] : [];
      }),
      locations: offices, salaries,
      programmeCompensation: source ? programmeBands(row.id).flatMap(band => {
        const company = companyLookup.get(band.company_id);
        const evidence = verifiedSource(band.source_id);
        if (company?.status !== 'verified' || !evidence) return [];
        return [{ id: band.id, companyId: company.id, companyName: company.name, country: band.country,
          qualification: band.qualification, experience: band.experience, min: Number(band.min_amount),
          max: Number(band.max_amount), currency: band.currency, unit: band.unit,
          publishedAt: band.published_at, source: evidence }];
      }).sort((a, b) => a.id.localeCompare(b.id)) : [],
      resources: resources.filter(resource => resource.skills.some(skill => required.includes(skill))),
      status: source ? 'verified' : 'sample', source
    }];
  });

  const companyProducts = groups(tables.company_products, 'company_id');
  const companyContacts = groups(tables.company_contacts, 'company_id');
  const companyLocations = groups(locations.values(), 'companyId');
  const rolesByCompany = groups(roles.flatMap(role => role.companies.map(company => ({ companyId: company.id, role }))), 'companyId');
  const catalogCompanies = companies.map(row => {
    const companyRoles = rolesByCompany(row.id).map(({ role }) => ({
      id: role.id, name: role.name, department: role.department, level: role.level, experience: role.experience,
      education: role.education,
      status: role.status, source: role.source, skills: role.skills,
      locations: role.locations.filter(office => office.companyId === row.id),
      salaries: role.salaries.filter(band => band.companyId === row.id)
    }));
    return {
      id: row.id, name: row.name, industry: industries.get(row.industry_id).name, type: row.classification,
      description: row.description, headquarters: row.headquarters, founded: row.founded, website: publicUrl(row.website),
      linkedin: publicUrl(row.linkedin), status: row.status, hasLogo: Boolean(row.has_logo), locations: companyLocations(row.id),
      products: companyProducts(row.id).map(item => item.product),
      contacts: companyContacts(row.id).flatMap(({ label, url }) => publicUrl(url) ? [{ label, url: publicUrl(url) }] : []),
      sources: row.evidence, departments: [...new Set(companyRoles.map(role => role.department))], roles: companyRoles
    };
  });
  return { companies: catalogCompanies, roles, resources };
}

// Coalesce concurrent reads. Retry a failed read on the next request.
export function catalogReader(db, { trackRevision = false } = {}) {
  let pending, expires = 0, version = -1;
  return async () => {
    const observed = trackRevision ? Number((await db.query('SELECT version_no FROM catalogue_revision WHERE id=1'))[0].version_no) : 0;
    if (!pending || observed > version || Date.now() >= expires) {
      expires = Date.now() + 60_000;
      version = Math.max(observed, version);
      const work = trackRevision ? db.transaction(tx => readCatalog({ ...db, query: tx.query }), { readOnly: true }) : readCatalog(db);
      const attempt = work.catch(error => {
        if (pending === attempt) pending = undefined;
        throw error;
      });
      pending = attempt;
    }
    return pending;
  };
}
