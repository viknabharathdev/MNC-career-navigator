import { browseCompanies, normalise } from './discovery.js';

const ignore = new Set('a an and are can could do does for from have how i in is it learn me my of on or please should the to what where which who with would company companies skills roles role careers career resources need start nearby near salaries salary'.split(' '));

export async function recommend(catalog, message, origin, model) {
  const words = [...new Set(normalise(message).match(/[a-z0-9]+/g) || [])].filter(word => !ignore.has(word));
  const nearby = /\b(nearby|near me|around me)\b/i.test(message);
  if (nearby && !origin) return {
    mode: 'search', answer: 'Choose a starting point in Nearby companies and enable location sharing here to search within 500 km.',
    companies: [], roles: [], resources: []
  };
  const companies = browseCompanies(catalog, nearby ? { mode: 'nearby', origin, radius: 500 } : {});
  const candidates = [
    ...companies.map(item => ({ kind: 'companies', item, title: item.name, context: [
      item.industry, item.headquarters, ...item.locations.map(place => place.city), ...item.roles.map(role => role.name)
    ] })),
    ...catalog.roles.map(item => ({ kind: 'roles', item, title: item.name, context: [item.department, ...item.skills] })),
    ...catalog.resources.map(item => ({ kind: 'resources', item, title: item.title, context: [item.provider, ...item.skills] }))
  ].map(candidate => {
    const title = normalise(candidate.title);
    const context = normalise(candidate.context.join(' '));
    const score = words.reduce((total, word) => total + (title.includes(word) ? 4 : context.includes(word) ? 1 : 0), 0);
    return { ...candidate, key: candidate.kind + ':' + candidate.item.id, score };
  }).sort((a, b) => b.score - a.score);
  const desired = /\b(learn|learning|course|courses|tutorial|resources)\b/i.test(message) ? 'resources'
    : /\b(skill|skills|salary|salaries|role|roles|experience)\b/i.test(message) ? 'roles' : 'companies';
  const matched = candidates.filter(candidate => candidate.score > 0 ||
    (!words.length && candidate.kind === desired));
  let selected = matched;
  let mode = 'search';
  if (model && matched.length) {
    try {
      const byKey = new Map(matched.map(candidate => [candidate.key, candidate]));
      selected = (await model(message, matched.slice(0, 20).map(({ key, title, context }) => ({ key, title, context }))))
        .map(key => byKey.get(key)).filter(Boolean);
      mode = 'bedrock';
    } catch {
      // Catalogue search remains available when inference fails.
    }
  }
  const links = Object.fromEntries(['companies', 'roles', 'resources'].map(kind => [
    kind, selected.filter(candidate => candidate.kind === kind).slice(0, 4).map(({ item, title }) =>
      kind === 'resources' ? { id: item.id, title, url: item.url } : { id: item.id, name: title })
  ]));
  const parts = [];
  if (links.companies.length) parts.push('Companies to explore: ' + links.companies.map(({ id, name }) => {
    const company = companies.find(item => item.id === id);
    return nearby ? name + ' (about ' + Math.round(company.distanceKm) + ' km away)' : name;
  }).join(', ') + '.');
  if (links.roles.length) {
    const role = catalog.roles.find(item => item.id === links.roles[0].id);
    let detail = role.name + ' includes skills such as ' + role.skills.slice(0, 4).join(', ') + '.';
    if (/\b(salary|salaries|pay|package)\b/i.test(message) && role.salaries.length) {
      const salary = role.salaries[0];
      detail += ' One ' + (salary.status === 'sample' ? 'illustrative' : 'reported') + ' estimate for ' + salary.city +
        ' is ' + salary.currency + ' ' + salary.min + '–' + salary.max + ' ' + salary.unit + ' (' + salary.experience + ').';
    }
    parts.push(detail);
  }
  if (links.resources.length) parts.push('Start with ' + links.resources[0].title + '.');
  return {
    mode, ...links, answer: parts.length ? parts.join(' ') :
      'The catalogue has no matching records. Try a company, city, career role or skill by name.'
  };
}
