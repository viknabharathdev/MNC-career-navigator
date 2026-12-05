import { useSearchParams, Link } from 'react-router-dom';
import { ArrowUpRight, BriefcaseBusiness, ChartNoAxesCombined, Cloud, CodeXml, Coins, Megaphone, ShieldCheck, Users } from 'lucide-react';
import useCareerCatalog from '../hooks/useCareerCatalog';
import { CatalogFilters, CatalogState, GuidanceHero, SkillCard } from '../components/GuidanceLayout';

const icons = [['cloud', Cloud], ['security', ShieldCheck], ['data', ChartNoAxesCombined], ['finance', Coins], ['marketing', Megaphone], ['human', Users], ['software', CodeXml]];

export default function Roles() {
  const [params, setParams] = useSearchParams();
  const query = useCareerCatalog('/roles');
  const roles = query.data || [];
  const search = params.get('q') || '';
  const level = params.get('level') || '';
  const department = params.get('department') || '';
  const update = (key, value) => setParams(current => {
    const next = new URLSearchParams(current);
    if (value) next.set(key, value); else next.delete(key);
    return next;
  }, { replace: true });
  const filtered = roles.filter(role => (!level || role.level === level) && (!department || role.department === department) && [role.name, role.department, ...role.skills].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  const sections = [...new Set(roles.map(role => role.department))].sort();
  const levels = ['Entry-level', 'Mid-level', 'Senior', 'Executive'].filter(item => roles.some(role => role.level === item));

  return <div className="guide-page container">
    <GuidanceHero name="Career roles" kind="roles" title="Explore career roles." description="See what people do at work, which skills they use and how a career can grow."/>
    <section className="guide-section" aria-labelledby="roles-heading"><h2 id="roles-heading">Role library</h2>
      <CatalogFilters placeholder="Search roles or skills" query={search} setQuery={value => update('q', value)} filters={[{ label: 'All departments', value: department, options: sections, onChange: value => update('department', value) }, { label: 'All career levels', value: level, options: levels, onChange: value => update('level', value) }]}/>
      <CatalogState query={query} empty={!filtered.length} reset={() => setParams({})}/>
      {!!filtered.length && <><p className="guide-count" aria-live="polite">{filtered.length} career {filtered.length === 1 ? 'role' : 'roles'}</p>
        <div className="guide-card-grid">{filtered.map(role => {
          const Icon = icons.find(([keyword]) => role.department.toLowerCase().includes(keyword))?.[1] || BriefcaseBusiness;
          return <article className="guide-card role-card" key={role.id}>
            <div className="guide-card-top"><span className="guide-icon"><Icon/></span><span className="guide-label">{role.level}</span></div>
            <div><p className="guide-meta">{role.department}</p><h3><Link to={'/roles/' + role.id}>{role.name}</Link></h3></div>
            <p className="guide-description">{role.description}</p>
            <div className="guide-card-bottom"><div className="guide-tags">{role.skills.slice(0, 2).map(skill => <SkillCard key={skill} skill={skill}/>)}</div><Link className="guide-circle" to={'/roles/' + role.id} aria-label={'Explore ' + role.name}><ArrowUpRight size={16}/></Link></div>
          </article>;
        })}</div></>}
    </section>
  </div>;
}
