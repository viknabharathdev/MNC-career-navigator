const groups = [
  ['country','Country','countries'], ['state','State or union territory','states'], ['district','District','districts'], ['city','City','cities'],
  ['industry','Industry','industries'], ['type','Company type','types'], ['department','Department','departments'], ['role','Career role','roles'],
  ['skill','Required skill','skills'], ['experience','Experience level','experiences'], ['qualification','Qualification','qualifications'], ['salary','Salary range (LPA)','salaries'], ['status','Source verification','statuses'],
];
export const filterKeys = groups.map(([key]) => key);
export function filterLabel(key, value, filters) {
  return key === 'qualification' ? filters?.qualifications?.find(item => item.value === value)?.label || 'Selected qualification' : value;
}
export default function FilterPanel({ filters, values, mode, onChange }) {
  const options = groups.filter(([key]) => (key !== 'country' || mode === 'global') && (!['district','state'].includes(key) || mode !== 'global' || values.has('country')));
  return <div className="ex-advanced" id="explorer-filters">{options.map(([key, label, source]) => <label key={key}><span>{label}</span>
    <select value={values.get(key) || ''} onChange={e => onChange(key, e.target.value)}><option value="">All {label === 'Salary range (LPA)' ? 'ranges' : label === 'Company type' ? 'types' : source}</option>
      {(filters[source] || []).map(item => key === 'qualification' ? <option key={item.value} value={item.value}>{item.label}</option> :
        <option key={item} value={item}>{key === 'salary' ? item.replace(/-/g,'–') + (item.includes('LPA') ? '' : ' LPA') : key === 'status' ? (item === 'verified' ? 'Source verified' : 'Sample records') : item}</option>)}
    </select></label>)}</div>;
}
