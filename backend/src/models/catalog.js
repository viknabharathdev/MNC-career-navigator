// All SQL identifiers are fixed; values are bound through the underlying driver.
const relatedTables = [
  'company_locations', 'company_products', 'company_contacts', 'company_sources', 'data_sources',
  'roles', 'departments', 'role_details', 'skills', 'role_skills', 'resource_skills',
  'learning_resources', 'company_roles', 'role_locations', 'salary_ranges', 'career_paths'
];
const byId = items => new Map(items.map(item => [item.id, item]));

async function readCatalog(db) {
  const [companies, ...related] = await Promise.all([
    db.query('SELECT c.*, i.name AS industry FROM companies c JOIN industries i ON i.id = c.industry_id WHERE c.data_status IN (?, ?) ORDER BY c.name', ['sample','verified']),
    ...relatedTables.map(table => db.query(`SELECT * FROM ${table}`))
  ]);
  const tables = Object.fromEntries(relatedTables.map((table, index) => [table, related[index]]));
  const skills = byId(tables.skills), sources = byId(tables.data_sources);
  const departments = byId(tables.departments);
  const locations = byId(tables.company_locations.map(row => ({
    id: row.id, companyId: row.company_id, city: row.city, state: row.state, district: row.district,
    country: row.country, lat: Number(row.lat), lng: Number(row.lng)
  })));
  const resources = tables.learning_resources.map(row => ({
    id: row.id, title: row.title, provider: row.provider, url: row.url, level: row.level_name,
    cost: row.cost, certification: row.certification,
    skills: tables.resource_skills.filter(link => link.resource_id === row.id).map(link => skills.get(link.skill_id).name)
  }));
  const companyLookup = byId(companies);
  const roles = tables.roles.map(row => {
    const required = tables.role_skills.filter(link => link.role_id === row.id).map(link => skills.get(link.skill_id).name);
    const details = tables.role_details.filter(detail => detail.role_id === row.id).sort((a,b) => a.position_no-b.position_no);
    const detailList = type => details.filter(detail => detail.detail_type === type).map(detail => detail.detail);
    return {
      id: row.id, name: row.name, description: row.description, department: departments.get(row.department_id).name,
      level: row.level_name, experience: row.experience, education: row.education, skills: required,
      responsibilities: detailList('responsibilities'), softSkills: detailList('softSkills'), certifications: detailList('certifications'),
      progression: tables.career_paths.filter(link => link.role_id === row.id).map(link => link.next_role),
      companies: tables.company_roles.filter(link => link.role_id === row.id && companyLookup.has(link.company_id))
        .map(link => ({id: link.company_id, name: companyLookup.get(link.company_id).name})),
      locations: tables.role_locations.filter(link => link.role_id === row.id).map(link => locations.get(link.location_id)),
      salaries: tables.salary_ranges.filter(band => band.role_id === row.id && companyLookup.has(band.company_id)).map(band => {
        const office = locations.get(band.location_id);
        return {companyId: band.company_id, companyName: companyLookup.get(band.company_id).name, locationId: office.id,
          city: office.city, country: office.country, min: Number(band.min_amount), max: Number(band.max_amount),
          currency: band.currency, unit: band.unit, experience: band.experience, status: band.data_status,
          source: sources.get(band.source_id)?.url || null};
      }),
      resources: resources.filter(resource => resource.skills.some(skill => required.includes(skill))),
      status: row.data_status || 'sample'
    };
  });
  const catalogCompanies = companies.map(row => {
    const companyRoles = roles.filter(role => role.companies.some(company => company.id === row.id)).map(role => ({
      id: role.id, name: role.name, department: role.department, level: role.level, experience: role.experience,
      skills: role.skills, locations: role.locations.filter(office => office.companyId === row.id),
      salaries: role.salaries.filter(band => band.companyId === row.id)
    }));
    return {
      id: row.id, name: row.name, industry: row.industry, type: row.classification,
      description: row.description, headquarters: row.headquarters, founded: row.founded, website: row.website,
      linkedin: row.linkedin, status: row.data_status, locations: [...locations.values()].filter(office => office.companyId === row.id),
      products: tables.company_products.filter(p => p.company_id === row.id).map(p => p.product),
      contacts: tables.company_contacts.filter(c => c.company_id === row.id).map(({label,url}) => ({label,url})),
      sources: tables.company_sources.filter(s => s.company_id === row.id).map(link => {
        const source = sources.get(link.source_id);
        return {label: source.label, url: source.url, verifiedAt: source.verified_at, status: source.data_status};
      }),
      departments: [...new Set(companyRoles.map(role => role.department))], roles: companyRoles
    };
  });
  return {companies: catalogCompanies, roles, resources};
}

// Coalesce concurrent reads. The small discovery catalog refreshes each minute,
// while a failed DB read is retried on the next request.
export function catalogReader(db) {
  let pending, expires = 0;
  return () => {
    if (!pending || Date.now() >= expires) {
      expires = Date.now() + 60_000;
      pending = readCatalog(db).catch(error => { pending = undefined; throw error; });
    }
    return pending;
  };
}
