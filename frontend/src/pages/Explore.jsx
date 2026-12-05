import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowRight, Building2, ChevronRight, Compass, Globe2, LayoutGrid, Map, MapPin, Navigation, SearchX, SlidersHorizontal, X } from 'lucide-react';
import CompanyMap from '../components/CompanyMap';
import CompanyCard from '../components/explorer/CompanyCard';
import SalaryTerms from '../components/SalaryTerms';
import LocationSelector from '../components/explorer/LocationSelector';
import FilterPanel, { filterKeys, filterLabel } from '../components/explorer/FilterPanel';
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
  const active = filterKeys.filter(key => params.get(key));
  const search = params.get('q') || '';
  const visibleFilters = active.filter(key => (key !== 'country' || mode === 'global') && (!['state','district'].includes(key) || mode !== 'global' || params.has('country')));
  const query = new URLSearchParams({ mode: mode === 'global' ? 'worldwide' : mode });
  visibleFilters.forEach(key => query.set(key, params.get(key)));
  const scope = new URLSearchParams();
  for (const key of ['mode', 'country', 'state', 'district']) {
    if (query.has(key)) scope.set(key, query.get(key));
  }
  const filterMeta = useCatalog('/filters?' + scope, retry);
  const hubs = (filterMeta.data?.cities || []).slice(0, 5);
  if (view === 'map') query.set('view', 'map');
  else query.set('page', params.get('page') || '1');
  if (search) query.set('q',search);
  if (mode === 'nearby' && origin) {
    query.set('radius',radius); query.set('lat',origin.lat); query.set('lng',origin.lng);
  }
  const waitingForPlace = mode === 'nearby' && !origin;
  const results = useCatalog(waitingForPlace ? null : '/companies?' + query.toString(), retry);
  const { companies = [], offices = [], total = 0, page = 1, pageSize = 24, hasSamples } = results.data || {};
  function changeParam(key, value, replace = false) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key,value); else next.delete(key);
      if (key !== 'page') next.delete('page');
      if (key === 'state' || key === 'country') { next.delete('district'); next.delete('city'); }
      if (key === 'country') next.delete('state');
      if (key === 'district') next.delete('city');
      return next;
    }, { replace });
  }
  function resetFilters() {
    const next = new URLSearchParams(params);
    [...filterKeys,'q','page'].forEach(key => next.delete(key));
    setParams(next);
  }
  function changeOrigin(value) { rememberOrigin(value); setOrigin(value); changeParam('page', ''); }
  return <div className="container ex-page">
    <ExplorerHero mode={mode}/>
    <div className="ex-modebar"><nav className="ex-modes" aria-label="Exploration mode">{Object.entries(modes).map(([key,{icon:Icon,label}]) => <Link key={key} aria-current={mode === key ? 'page' : undefined} to={'/explore/' + key}><Icon size={16}/>{label}</Link>)}</nav>
    <span className="ex-source-note"><span/>{hasSamples ? 'Includes sample records' : 'Company directory'}</span></div>
    {mode === 'nearby' && <LocationSelector origin={origin} onChange={changeOrigin}/>}
    <section className="ex-refine" aria-label="Company search and filters">
      <div className="ex-tools"><SearchBar key={mode} query={search} onSubmit={(value, replace) => changeParam('q',value,replace)}/><button className={'ex-ghost ' + (expanded ? 'ex-selected' : '')} aria-expanded={expanded} aria-controls="explorer-filters" onClick={() => setExpanded(!expanded)}><SlidersHorizontal size={17}/>Filters{active.length > 0 && <span className="ex-count">{active.length}</span>}</button></div>
      {expanded && (filterMeta.error ? <p className="ex-message" role="alert">Filters could not be loaded. <button className="ex-inline-link" onClick={() => setRetry(v => v+1)}>Retry</button></p> : filterMeta.loading ? <p className="ex-message">Loading filters…</p> : <FilterPanel filters={filterMeta.data || {}} values={params} mode={mode} onChange={changeParam}/>)}
      {(expanded || params.has('salary')) && mode !== 'global' && <SalaryTerms className="ex-subtle" summary="How salary filters work">
        <p>Salary filters match office-specific records. Open a career role to see any published national programme compensation.</p>
      </SalaryTerms>}
      {mode === 'india' && hubs.length > 0 && <div className="ex-quick"><span>Cities</span>{hubs.map(hub => <button key={hub} className={params.get('city') === hub ? 'ex-selected' : undefined} aria-pressed={params.get('city') === hub} onClick={() => changeParam('city',params.get('city') === hub ? '' : hub)}>{hub}</button>)}</div>}
      {mode === 'nearby' && <div className="ex-quick"><span>Search radius</span>{radii.map(r => <button className={r === radius ? 'ex-selected' : undefined} key={r} aria-pressed={radius === r} onClick={() => changeParam('radius',r)}>{r} km</button>)}</div>}
      {(visibleFilters.length > 0 || search) && <div className="ex-quick ex-active">{search && <button onClick={() => changeParam('q','')} aria-label={'Remove search for ' + search}>{search}<X size={13}/></button>}{visibleFilters.map(key => {
        const label = filterLabel(key, params.get(key), filterMeta.data);
        return <button key={key} onClick={() => changeParam(key,'')} aria-label={'Remove ' + key + ' filter: ' + label}>{label}<X size={13}/></button>;
      })}<button className="ex-inline-link" onClick={resetFilters}>Clear all</button></div>}
    </section>
    <section className="ex-results" aria-label="Company results"><div className="ex-results-head"><h2>Company directory</h2>
    <div className="ex-view-switch" aria-label="Result layout">{[['cards',LayoutGrid,'Cards'],['map',Map,'Map']].map(([value,Icon,label]) => <button aria-pressed={view === value} key={value} onClick={() => changeParam('view',value === 'cards' ? '' : value)}><Icon size={15}/>{label}</button>)}</div></div>
    {waitingForPlace ? <div className="ex-empty"><span className="ex-empty-icon"><Compass/></span><h3>Start with a location</h3><p>Choose a place above to discover offices within {radius} km, or explore a whole region.</p><Link to="/explore/india" className="ex-inline-link">Explore all of India <ArrowRight size={15}/></Link></div> :
    results.error ? <div className="ex-empty" role="alert"><Building2/><h3>The directory could not be loaded</h3><p>{results.error}</p><button className="ex-ghost" onClick={() => setRetry(v => v+1)}>Retry</button></div> :
    results.loading ? <p className="ex-message" role="status">Looking up companies…</p> :
    total === 0 ? <div className="ex-empty"><span className="ex-empty-icon"><SearchX/></span><h3>No matching companies</h3><p>{params.has('salary') ? 'No office salary records match these filters. Clear the salary filter to explore more companies.' : mode === 'nearby' ? 'Try another starting point, a wider radius or fewer filters.' : 'Try a different location or adjust the search filters.'}</p>{(visibleFilters.length > 0 || search) && <button className="ex-ghost" onClick={resetFilters}>Clear filters</button>}</div> :
    <><p className="ex-results-count" role="status">{total} {total === 1 ? 'company' : 'companies'}{mode === 'nearby' ? ' · Approximate straight-line distances' : ''}</p>{view === 'map' ? <CompanyMap offices={offices} mode={mode} origin={mode === 'nearby' ? origin : null}/> : <>
      <div className="ex-company-grid">{companies.map(company => <CompanyCard key={company.id} company={company} nearby={mode === 'nearby'}/>)}</div>
      {total > pageSize && <nav className="ex-quick" aria-label="Company result pages">
        <button disabled={page === 1} onClick={() => changeParam('page', page - 1)}>Previous page</button>
        <span>Page {page} of {Math.ceil(total / pageSize)}</span>
        <button disabled={page * pageSize >= total} onClick={() => changeParam('page', page + 1)}>Next page</button>
      </nav>}
    </>}</>}
    </section>
  </div>;
}
