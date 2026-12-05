import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, BriefcaseBusiness, Building2, CalendarDays, Check, ChevronRight, CircleHelp, Globe2, Link as LinkIcon, MapPin, Package, UsersRound } from 'lucide-react';
import CompanyMark from '../components/explorer/CompanyMark';
import { SaveButton } from '../account/StudentContext';
import { useCatalog } from '../components/explorer/useCatalog';
import { formatDistance, readOrigin, unique } from '../utilities/explorerLocation';
import '../styles/explore.css';

function External({ href, children, className }) {
  if (typeof href !== 'string' || !/^https?:\/\//i.test(href)) return null;
  return <a href={href} className={className} rel="noopener noreferrer" target="_blank">{children}<ArrowUpRight size={15}/></a>;
}
function SectionTitle({ icon: Icon, children }) {
  return <div className="ex-section-title"><span className="ex-tile-icon"><Icon size={20}/></span><h2>{children}</h2></div>;
}
function ProfileOffices({ company, origin, setRoleOffice }) {
  const offices = company.locations;
  const countries = unique(offices.map(office => office.country));
  const [selected,setSelected] = useState('');
  const filtered = offices.filter(office => !selected || office.country === selected);
  return <section className="ex-profile-card">
    <SectionTitle icon={MapPin}>Office locations</SectionTitle>
    <p className="ex-text">Distances use approximate office coordinates.</p>
    {countries.length > 1 && <label className="ex-compact-field"><span>Region</span><select value={selected} onChange={e => setSelected(e.target.value)}><option value="">All countries</option>{countries.map(country => <option key={country}>{country}</option>)}</select></label>}
    <ul className="ex-office-list">{filtered.map(office => <li key={office.id}><span className="ex-office-pin"><MapPin size={16}/></span><div><strong>{office.city}</strong><small>{unique([office.state,office.country]).join(', ')}</small>
      {office.address && <small>{office.address}{office.postalCode && ' · ' + office.postalCode}</small>}
      {office.addressSource && <small className="ex-office-sources">
        <External href={office.addressSource.url}>Address source</External>
        <External href={office.coordinateSource?.url}>{office.coordinateSource?.label.includes('OpenStreetMap') ? 'Map source © OpenStreetMap contributors' : 'Map source'}</External>
        {!office.coordinateSource && <span>Verified coordinates: Not publicly available</span>}
        <span>Checked {office.addressSource.verifiedAt}</span>
      </small>}
      {company.roles.some(role => role.locations.some(place => place.id === office.id)) &&
        <a className="ex-inline-link" href="#company-career-roles" onClick={() => setRoleOffice(office.id)}>Career roles at this office <ArrowRight size={15}/></a>}
      </div>{office.distanceKm != null && <span className="ex-office-distance">{formatDistance(office.distanceKm)}</span>}</li>)}</ul>
    {origin && <p className="ex-subtle">Straight-line distances from {origin.label}.</p>}
    {!origin && <Link className="ex-inline-link" to="/explore/nearby">Explore from your location <ArrowRight size={15}/></Link>}
    {company.roles.length > 0 && <a className="ex-inline-link" href="#company-career-roles" onClick={() => setRoleOffice('')}>Explore company career roles <ArrowRight size={15}/></a>}
  </section>;
}
function CompanyRoles({ company, office, setOffice }) {
  const [department,setDepartment] = useState('');
  const roles = company.roles || [];
  const offices = company.locations || [];
  const filtered = roles.filter(role => (!department || role.department === department) && (!office || role.locations?.some(place => String(place.id) === office)));
  return <section id="company-career-roles" className="ex-profile-card ex-span-wide"><SectionTitle icon={BriefcaseBusiness}>Career roles</SectionTitle>
    <p className="ex-text">{company.status === 'verified' ? 'Explore published career paths. An office appears only when the source identifies it.' : 'Explore example roles and levels by department and office.'}</p>
    <div className="ex-role-filters"><label className="ex-compact-field"><span>Department</span><select value={department} onChange={e => setDepartment(e.target.value)}><option value="">All departments</option>{unique(roles.map(role => role.department)).map(item => <option key={item}>{item}</option>)}</select></label>
    <label className="ex-compact-field"><span>Office</span><select value={office} onChange={e => setOffice(e.target.value)}><option value="">All locations</option>{offices.map(item => <option key={item.id} value={item.id}>{item.city}, {item.country}</option>)}</select></label></div>
    <div className="ex-role-list">{filtered.map(role => <Link key={role.id} to={'/roles/' + role.id}><div><strong>{role.name}</strong><small>{unique([role.department,role.level,unique((role.locations || []).map(location => location.city)).join(', ')]).join(' · ')}</small></div><ArrowRight size={17}/></Link>)}
    {!filtered.length && <p className="ex-subtle">{company.status === 'verified' && !roles.length ? 'Not publicly available' : 'No catalog roles match this selection.'}</p>}</div></section>;
}
function ProfileContent({ company, back, origin }) {
  const [office,setOffice] = useState('');
  return <>
    <nav className="ex-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={13}/><Link to={back}>Company explorer</Link><ChevronRight size={13}/><span>{company.name}</span></nav>
    <header className="ex-profile-hero"><div className="ex-profile-heading"><CompanyMark company={company}/><div><span className="ex-category">{company.industry}{company.status === 'verified' && ' · Source verified'}</span><h1>{company.name}</h1></div></div>
      <div className="ex-profile-details"><span><Building2 size={16}/>{company.type}</span><span><MapPin size={16}/>{company.headquarters ? company.headquarters : 'Headquarters not verified'}</span>{company.founded && <span><CalendarDays size={16}/>Founded {company.founded}</span>}</div>
      <div className="ex-profile-actions"><External href={company.website} className="ex-solid-link">Official website</External><External href={company.linkedin} className="ex-ghost">LinkedIn</External><SaveButton category="companies" id={company.id} label={company.name}/></div>
    </header>
    <div className="ex-profile-grid"><section className="ex-profile-card"><SectionTitle icon={Building2}>Company overview</SectionTitle><p className="ex-prose">{company.description}</p>
      <h3 className="ex-small-heading"><Package size={16}/>Products and services</h3><ul className="ex-products">{company.products.map(product => <li key={product}><Check size={15}/>{product}</li>)}</ul>
      <h3 className="ex-small-heading"><UsersRound size={16}/>Departments</h3><div className="ex-tags">{company.departments.map(dept => <span key={dept}>{dept}</span>)}</div>
    </section>
    <ProfileOffices company={company} origin={origin} setRoleOffice={setOffice}/>
    <CompanyRoles company={company} office={office} setOffice={setOffice}/>
    <section className="ex-profile-card"><SectionTitle icon={Globe2}>Business contacts</SectionTitle><div className="ex-external-links">{company.contacts.map(contact => <External key={contact.url} href={contact.url}>{contact.label}</External>)}{!company.contacts.length && <External href={company.website}>Visit the company website</External>}</div></section>
    <section className="ex-profile-card"><SectionTitle icon={LinkIcon}>Sources and verification</SectionTitle>
      {company.status === 'sample' && <p className="ex-text">Illustrative company profile. Use the official sources to confirm details.</p>}
      <ul className="ex-sources">{company.sources.map(source => <li key={source.url}><External href={source.url}>{source.label}</External><small>{source.verifiedAt ? 'Last verified ' + String(source.verifiedAt).slice(0,10) : 'Verification date unavailable'}</small></li>)}</ul>
    </section></div>
    <Link className="ex-inline-link ex-back" to={back}><ArrowLeft size={16}/>Back to company explorer</Link>
  </>;
}
export default function CompanyProfile() {
  const { id } = useParams();
  const location = useLocation();
  const back = location.state?.explorer?.startsWith('/explore/') ? location.state.explorer : '/explore/india';
  const [origin] = useState(readOrigin);
  const [retry,setRetry] = useState(0);
  const query = origin ? '?' + new URLSearchParams({ lat: origin.lat, lng: origin.lng }) : '';
  const result = useCatalog('/companies/' + encodeURIComponent(id) + query, retry);
  return <div className="container ex-page ex-profile">
    {result.loading ? <p className="ex-message" role="status">Loading company profile…</p> : result.error ? <section className="ex-empty"><CircleHelp size={26}/><h1>Company profile unavailable</h1><p>{result.error}</p><button className="ex-ghost" onClick={() => setRetry(v => v+1)}>Retry</button><Link className="ex-inline-link" to={back}>Return to explorer <ArrowRight size={15}/></Link></section> : <ProfileContent key={id} company={result.data} back={back} origin={origin}/>}
  </div>;
}
