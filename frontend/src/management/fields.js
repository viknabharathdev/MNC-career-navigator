const field = (key, label, type = 'text', optional = false, hint = '') => ({ key, label, type, optional, hint });
const id = field('id', 'Record ID', 'text', false, 'Use lowercase letters, numbers and hyphens. IDs stay fixed after publication.');
const source = field('source_id', 'Verified source ID', 'source');
const company = field('company_id', 'Company ID', 'company');
const role = field('role_id', 'Career role ID', 'role');
const currency = [field('min_amount', 'Minimum amount', 'number'), field('max_amount', 'Maximum amount', 'number'),
  field('currency', 'Currency code', 'text', false, 'Use the three-letter code, such as INR.'),
  field('unit', 'Unit', 'text', false, 'Use the unit used by the source, such as LPA.'),
  field('experience', 'Experience scope'), field('published_at', 'Publication date', 'date', true), source];
export const catalogueForms = {
  industries: { title: 'Industries', fields: [id, field('name', 'Industry name')] },
  companies: { title: 'Companies', fields: [
    id, field('name', 'Company name'), field('industry_id', 'Industry', 'industry'),
    field('classification', 'Company category'),
    field('logo_png', 'Company logo', 'png', true, 'Upload an official PNG up to 256 × 256 pixels and 16 KiB. Cite its official source on the record.'),
    field('description', 'Overview', 'textarea'), field('website', 'Official website', 'url'),
    field('linkedin', 'Official LinkedIn URL', 'url', true), field('headquarters', 'Headquarters', 'text', true),
    field('founded', 'Year founded', 'number', true), field('sources', 'Verified source IDs', 'list', false, 'Separate IDs with commas.')
  ]},
  offices: { title: 'Offices', fields: [
    id, company, field('city', 'City'), field('district', 'District'), field('state', 'State or region'), field('country', 'Country'),
    field('street_address', 'Official office address', 'textarea'), field('postal_code', 'Postal code', 'text', true),
    field('address_source_id', 'Verified address source ID', 'source'), field('lat', 'Latitude', 'number', true),
    field('lng', 'Longitude', 'number', true),
    field('coordinate_source_id', 'Verified coordinate source ID', 'source', true, 'Both coordinates and their evidence are required to add a map pin.')
  ]},
  roles: { title: 'Career roles', fields: [
    id, field('name', 'Role title'), field('department_id', 'Department', 'department'), field('level_name', 'Career level'),
    field('experience', 'Experience requirements'), field('education', 'Qualifications', 'textarea'),
    field('description', 'Role overview', 'textarea'), source, field('skills', 'Technical skill IDs', 'list', true, 'Separate IDs with commas.'),
    field('companies', 'Company associations', 'json', true, 'List objects with company_id and source_id.'),
    field('offices', 'Office associations', 'json', true, 'List objects with company_id, location_id and source_id.'),
    field('details', 'Responsibilities and other details', 'json', true, 'List objects with detail_type, position_no and detail. Supported types are responsibilities, softSkills, certifications, postingPlace and publishedAt.'),
    field('progression', 'Source-backed progression', 'json', true, 'List objects with next_role and position_no.')
  ]},
  salaries: { title: 'Office salary ranges', fields: [
    id, company, role, field('location_id', 'Verified office ID', 'office'), ...currency,
    field('evidence_kind', 'Evidence type', ['employer-published','third-party-estimate'])
  ]},
  programmes: { title: 'National programme compensation', fields: [
    id, company, role, field('country', 'Country'), field('qualification', 'Eligibility or qualification'), ...currency
  ]},
  skills: { title: 'Skills', fields: [id, field('name', 'Skill name')] },
  resources: { title: 'Learning resources', fields: [
    id, field('title', 'Resource title'), field('provider', 'Publisher'), field('url', 'Publisher URL', 'url'),
    field('level_name', 'Level'), field('cost', 'Cost label'), field('certification', 'Certification'), source,
    field('skills', 'Related skill IDs', 'list', true, 'Separate IDs with commas.')
  ]},
  sources: { title: 'Sources', fields: [id, field('label', 'Source label'), field('url', 'Evidence URL', 'url'), field('verified_at', 'Verification date', 'date')] }
};

export function formValues(entity, record = {}) {
  return Object.fromEntries(catalogueForms[entity].fields.map(({ key, type }) => {
    const value = record[key];
    if (value == null) return [key, ''];
    if (type === 'list') return [key, value.join(', ')];
    if (type === 'json') return [key, JSON.stringify(value, null, 2)];
    return [key, String(value)];
  }));
}

export function recordValues(entity, values) {
  const entries = catalogueForms[entity].fields.flatMap(({ key, type, label }) => {
    const value = values[key]?.trim();
    if (type === 'png') return [[key, value || null]];
    if (!value) return [];
    if (type === 'list') return [[key, value.split(',').map(item => item.trim()).filter(Boolean)]];
    if (type === 'number') return [[key, Number(value)]];
    if (type === 'json') {
      try {
        const array = JSON.parse(value);
        if (Array.isArray(array)) return [[key, array]];
      } catch { /* The input is handled below. */ }
      throw new Error(label + ' requires a JSON array.');
    }
    return [[key, value]];
  });
  return Object.fromEntries(entries);
}
