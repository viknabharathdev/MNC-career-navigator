import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowRight, Building2, ChevronRight, Compass, Globe2, LayoutGrid, Map, MapPin, Navigation, SearchX, SlidersHorizontal, X } from 'lucide-react';
import CompanyMap from '../components/CompanyMap';
import CompanyCard from '../components/explorer/CompanyCard';
import LocationSelector from '../components/explorer/LocationSelector';
import FilterPanel, { filterKeys } from '../components/explorer/FilterPanel';
import SearchBar from '../components/explorer/SearchBar';
import { useCatalog } from '../components/explorer/useCatalog';
import { readOrigin, rememberOrigin } from '../utilities/explorerLocation';
import '../styles/explore.css';

const modes = {
  nearby: { title: 'Nearby companies', description: 'Find the companies and career paths within reach of your own neighbourhood.', label: 'Nearby', icon: Navigation, art: 'nearby' },
  india: { title: 'Explore India', description: 'Discover companies across India, from established technology hubs to emerging business centres.', label: 'India', icon: MapPin, art: 'india' },
  global: { title: 'Global explorer', description: 'Explore international offices and see how careers connect across countries and industries.', label: 'Worldwide', icon: Globe2, art: 'global' },
};
const radii = ['25', '50', '100', '250', '500'];
const hubs = ['Bengaluru', 'Hyderabad', 'Pune', 'Chennai', 'Mumbai'];

function ExplorerHero({ mode }) {
  const current = modes[mode];
  return <header className={'ex-hero ex-hero-' + mode}>
    <div className="ex-hero-content"><nav className="ex-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={13}/><span>Company explorer</span></nav>
    <h1>{current.title}</h1><p>{current.description}</p></div>
    <img className="ex-hero-art" src={'/art/' + current.art + '.png'} alt="" aria-hidden="true"/>
  </header>;
}

export default function Explore() {
  const route = useLocation();
  const modePath = route.pathname.split('/').filter(Boolean).at(-1);
  const mode = modes[modePath] ? modePath : 'nearby';
  const [params, setParams] = useSearchParams();
  const [expanded,setExpanded] = useState(false);
  const [origin,setOrigin] = useState(readOrigin);
  const [retry,setRetry] = useState(0);
  const view = params.get('view') === 'map' ? 'map' : 'cards';
  const radius = radii.includes(params.get('radius')) ? params.get('radius') : '500';
  const filterMeta = useCatalog('/filters', retry);
  const active = filterKeys.filter(key => params.get(key));
  const search = params.get('q') || '';
  const visibleFilters = active.filter(key => (key !== 'country' || mode === 'global') && (!['state','district'].includes(key) || mode !== 'global' || params.get('country') === 'India'));
  const query = new URLSearchParams({ mode: mode === 'global' ? 'worldwide' : mode });
  visibleFilters.forEach(key => query.set(key, params.get(key)));
  if (search) query.set('q',search);
  if (mode === 'nearby' && origin) {
    query.set('radius',radius); query.set('lat',origin.lat); query.set('lng',origin.lng);
  }
  const waitingForPlace = mode === 'nearby' && !origin;
  const results = useCatalog(waitingForPlace ? null : '/companies?' + query.toString(), retry);
  const companies = results.data || [];
  const offices = companies.flatMap(company => (company.locations || []).map(office => ({
    ...office, key: company.id + '-' + office.id, companyId:company.id, companyName:company.name,
  })));
  function changeParam(key, value) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key,value); else next.delete(key);
      if (key === 'state' || key === 'country') { next.delete('district'); next.delete('city'); }
      if (key === 'country') next.delete('state');
      if (key === 'district') next.delete('city');
      return next;
    });
  }
  function resetFilters() {
    const next = new URLSearchParams(params);
    [...filterKeys,'q'].forEach(key => next.delete(key));
    setParams(next);
  }
  function changeOrigin(value) { rememberOrigin(value); setOrigin(value); }
  return <div className="container ex-page">
    <ExplorerHero mode={mode}/>
    <div className="ex-modebar"><nav className="ex-modes" aria-label="Exploration mode">{Object.entries(modes).map(([key,{icon:Icon,label}]) => <Link key={key} aria-current={mode === key ? 'page' : undefined} to={'/explore/' + key}><Icon size={16}/>{label}</Link>)}</nav>
    <span className="ex-source-note"><span/>{companies.some(company => company.status === 'sample') ? 'Includes sample records' : 'Company directory'}</span></div>
    {mode === 'nearby' && <LocationSelector origin={origin} onChange={changeOrigin}/>}
    <section className="ex-refine" aria-label="Company search and filters">
      <div className="ex-tools"><SearchBar key={mode} query={search} onSubmit={value => changeParam('q',value)}/><button className={'ex-ghost ' + (expanded ? 'ex-selected' : '')} aria-expanded={expanded} aria-controls="explorer-filters" onClick={() => setExpanded(!expanded)}><SlidersHorizontal size={17}/>Filters{active.length > 0 && <span className="ex-count">{active.length}</span>}</button></div>
      {expanded && (filterMeta.error ? <p className="ex-message" role="alert">Filters could not be loaded. <button className="ex-inline-link" onClick={() => setRetry(v => v+1)}>Retry</button></p> : filterMeta.loading ? <p className="ex-message">Loading filters…</p> : <FilterPanel filters={filterMeta.data || {}} values={params} mode={mode} onChange={changeParam}/>)}
      {(expanded || params.has('salary')) && mode !== 'global' && <details className="ex-subtle">
        <summary>How salary filters work</summary>
        <p>LPA means lakh rupees per year. CTC is the employer’s total annual cost, which can include variable pay and benefits. Your monthly take-home pay can differ.</p>
        <p>Salary filters match office-specific records. Open a career role to see any published national programme compensation.</p>
      </details>}
      {mode === 'india' && <div className="ex-quick"><span>Popular hubs</span>{hubs.map(hub => <button key={hub} className={params.get('city') === hub ? 'ex-selected' : undefined} aria-pressed={params.get('city') === hub} onClick={() => changeParam('city',params.get('city') === hub ? '' : hub)}>{hub}</button>)}</div>}
      {mode === 'nearby' && <div className="ex-quick"><span>Search radius</span>{radii.map(r => <button className={r === radius ? 'ex-selected' : undefined} key={r} aria-pressed={radius === r} onClick={() => changeParam('radius',r)}>{r} km</button>)}</div>}
      {(visibleFilters.length > 0 || search) && <div className="ex-quick ex-active">{search && <button onClick={() => changeParam('q','')} aria-label={'Remove search for ' + search}>{search}<X size={13}/></button>}{visibleFilters.map(key => <button key={key} onClick={() => changeParam(key,'')} aria-label={'Remove ' + key + ' filter: ' + params.get(key)}>{params.get(key)}<X size={13}/></button>)}<button className="ex-inline-link" onClick={resetFilters}>Clear all</button></div>}
    </section>
    <section className="ex-results" aria-label="Company results"><div className="ex-results-head"><h2>Company directory</h2>
    <div className="ex-view-switch" aria-label="Result layout">{[['cards',LayoutGrid,'Cards'],['map',Map,'Map']].map(([value,Icon,label]) => <button aria-pressed={view === value} key={value} onClick={() => changeParam('view',value === 'cards' ? '' : value)}><Icon size={15}/>{label}</button>)}</div></div>
    {waitingForPlace ? <div className="ex-empty"><span className="ex-empty-icon"><Compass/></span><h3>Start with a location</h3><p>Choose a place above to discover offices within {radius} km, or explore a whole region.</p><Link to="/explore/india" className="ex-inline-link">Explore all of India <ArrowRight size={15}/></Link></div> :
    results.error ? <div className="ex-empty" role="alert"><Building2/><h3>The directory could not be loaded</h3><p>{results.error}</p><button className="ex-ghost" onClick={() => setRetry(v => v+1)}>Retry</button></div> :
    results.loading ? <p className="ex-message" role="status">Looking up companies…</p> :
    companies.length === 0 ? <div className="ex-empty"><span className="ex-empty-icon"><SearchX/></span><h3>No matching companies</h3><p>{params.has('salary') ? 'No office salary records match these filters. Clear the salary filter to explore more companies.' : mode === 'nearby' ? 'Try another starting point, a wider radius or fewer filters.' : 'Try a different location or adjust the search filters.'}</p>{(visibleFilters.length > 0 || search) && <button className="ex-ghost" onClick={resetFilters}>Clear filters</button>}</div> :
    <><p className="ex-results-count" role="status">{companies.length} {companies.length === 1 ? 'company' : 'companies'}{mode === 'nearby' ? ' · Approximate straight-line distances' : ''}</p>{view === 'map' ? <CompanyMap offices={offices} mode={mode} origin={mode === 'nearby' ? origin : null}/> : <div className="ex-company-grid">{companies.map(company => <CompanyCard key={company.id} company={company} nearby={mode === 'nearby'}/>)}</div>}</>}
    </section>
  </div>;
}
