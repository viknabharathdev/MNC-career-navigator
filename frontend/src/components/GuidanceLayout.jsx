import { Link } from 'react-router-dom';
import { SaveButton } from '../account/StudentContext';
import { ArrowUpRight, BookOpen, BriefcaseBusiness, Check, ChevronRight, CircuitBoard, CodeXml, FileText, Layers3, RefreshCw, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import '../styles/guidance.css';

const artIcons = {
  roles: [BriefcaseBusiness, CodeXml, CircuitBoard],
  resources: [BookOpen, CodeXml, Layers3],
  resume: [FileText, Check, BriefcaseBusiness],
  assistant: [Sparkles, BookOpen, BriefcaseBusiness]
};

export function GuidanceHero({ title, description, name, kind, children }) {
  const [MainIcon, LeftIcon, RightIcon] = artIcons[kind];
  return <header className={'guide-hero guide-hero-' + kind}>
    <div className="guide-hero-copy">
      <nav className="guide-crumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={13}/><span>{name}</span></nav>
      <h1>{title}</h1><p>{description}</p>{children}
    </div>
    <div className="guide-hero-art" aria-hidden="true"><div className="guide-orbit"/><div className="guide-orbit guide-orbit-inner"/>
      <span className="guide-orbit-main"><MainIcon/></span><span className="guide-orbit-point left"><LeftIcon/></span><span className="guide-orbit-point right"><RightIcon/></span>
    </div>
  </header>;
}

export function CatalogFilters({ query, setQuery, placeholder, filters = [] }) {
  return <div className="guide-filters"><label className="guide-search"><Search size={19}/><input type="search" aria-label={placeholder} placeholder={placeholder} value={query} onChange={e => setQuery(e.target.value)}/></label>
    {filters.map(({ label, value, options, onChange }) => <label className="guide-select" key={label}><SlidersHorizontal size={15}/><select aria-label={label} value={value} onChange={e => onChange(e.target.value)}><option value="">{label}</option>{options.map(option => <option key={option}>{option}</option>)}</select></label>)}</div>;
}

export function CatalogState({ query, empty, reset }) {
  if (query.loading) return <div role="status" className="guide-state"><span className="guide-loader"/>Loading the catalog…</div>;
  if (query.error) return <div role="alert" className="guide-state"><p>{query.error.message}</p>{query.error.status !== 404 && <button className="btn" onClick={query.retry}><RefreshCw size={15}/>Try again</button>}</div>;
  if (empty) return <div className="guide-state"><Search/><h3>No matches found</h3><p>Try another search term or clear the filters.</p><button className="btn" onClick={reset}><X size={15}/>Clear filters</button></div>;
  return null;
}

export function LearningResourceCard({ resource }) {
  return <article className="guide-card resource-card">
    <div className="guide-card-top"><span className="guide-icon cyan"><BookOpen/></span><span className="guide-label">{resource.cost}</span></div>
    <div><p className="guide-meta">{resource.provider}</p><h3><a href={resource.url} target="_blank" rel="noopener noreferrer">{resource.title}</a></h3></div>
    <div className="guide-small"><span>{resource.level}</span><span>{resource.certification}</span><span>{resource.source ? 'Checked ' + resource.source.verifiedAt : 'Link pending verification'}</span></div>
    <div className="guide-card-bottom"><div className="guide-tags">{resource.skills.map(skill => <SkillCard key={skill} skill={skill}/>)}</div><a className="guide-circle" aria-label={'Open ' + resource.title} href={resource.url} target="_blank" rel="noopener noreferrer"><ArrowUpRight size={16}/></a></div>
    <SaveButton category="resources" id={resource.id} label={resource.title}/>
  </article>;
}

export function SkillCard({ skill }) {
  return <Link className="guide-tag" to={'/resources?skill=' + encodeURIComponent(skill)}>{skill}</Link>;
}
