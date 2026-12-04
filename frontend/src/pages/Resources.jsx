import { Link, useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import useCareerCatalog from '../hooks/useCareerCatalog';
import { CatalogFilters, CatalogState, GuidanceHero, LearningResourceCard } from '../components/GuidanceLayout';

export default function Resources() {
  const [params, setParams] = useSearchParams();
  const query = useCareerCatalog('/resources');
  const items = query.data || [];
  const search = params.get('q') || '';
  const skill = params.get('skill') || '';
  const provider = params.get('provider') || '';
  const cost = params.get('cost') || '';
  const update = (key, value) => setParams(current => {
    const next = new URLSearchParams(current);
    if (value) next.set(key, value); else next.delete(key);
    return next;
  }, { replace: true });
  const filtered = items.filter(item => (!skill || item.skills.some(word => word.toLowerCase() === skill.toLowerCase())) && (!provider || item.provider === provider) && (!cost || item.cost === cost) && [item.title, item.provider, ...item.skills].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  return <div className="guide-page container"><GuidanceHero name="Learning resources" title="Learn the skills behind the role." description="Find courses, tutorials and documentation by skill, provider or cost." kind="resources"/>
    <section className="guide-section" aria-labelledby="resources-heading"><h2 id="resources-heading">Resource library</h2>
      <CatalogFilters placeholder="Search resources or skills" query={search} setQuery={v => update('q', v)} filters={[
        { label: 'All providers', value: provider, options: [...new Set(items.map(item => item.provider))].sort(), onChange: v => update('provider', v) },
        { label: 'Any price', value: cost, options: [...new Set(items.map(item => item.cost))].sort(), onChange: v => update('cost', v) }
      ]}/>
      {skill && <button className="guide-active-filter" onClick={() => update('skill', '')} aria-label={'Remove skill filter ' + skill}>{skill}<X size={13}/></button>}
      <CatalogState query={query} empty={!filtered.length} reset={() => setParams({})}/>
      {!!filtered.length && <><p className="guide-count" aria-live="polite">{filtered.length} learning {filtered.length === 1 ? 'resource' : 'resources'}</p><div className="guide-card-grid">{filtered.map(item => <LearningResourceCard resource={item} key={item.id}/>)}</div></>}
      {skill && <Link className="guide-inline-link" to="/resume">Resume guidance</Link>}
    </section>
  </div>;
}
