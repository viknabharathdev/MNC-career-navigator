import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BookOpen, BriefcaseBusiness, Building2, ChevronRight, CircleCheck, GraduationCap, Layers3, MapPin, Network, Wallet } from 'lucide-react';
import useCareerCatalog from '../hooks/useCareerCatalog';
import { CatalogState, LearningResourceCard, SkillCard } from '../components/GuidanceLayout';
import SalaryTerms from '../components/SalaryTerms';
import { SaveButton } from '../account/StudentContext';

function Panel({ icon: Icon, title, children, wide }) {
  return <section className={'guide-panel' + (wide ? ' guide-panel-wide' : '')}><div className="guide-panel-title"><span className="guide-icon small"><Icon/></span><h2>{title}</h2></div>{children}</section>;
}

const unavailable = 'Not publicly available';
const salaryEvidence = {
  'employer-published': 'Employer-published range',
  'third-party-estimate': 'Third-party estimate',
};

function SourceDate({ publishedAt, checkedAt }) {
  return <small>{publishedAt ? 'Published ' + publishedAt : 'Publication date unavailable'}{checkedAt && ' · Checked ' + checkedAt}</small>;
}

function SalaryCard({ salaries }) {
  return <Panel title="Compensation" icon={Wallet} wide>{salaries.length ? <div className="salary-grid">{salaries.map((salary, index) => <div className="salary-item" key={index}>
    <p>{salary.companyName} · {salary.city}, {salary.country}</p><strong>{salary.currency === 'INR' ? '₹' : salary.currency + ' '}{salary.min}–{salary.max} {salary.unit}</strong><small>{salary.experience} · {salary.status === 'sample' ? 'Illustrative estimate' : salaryEvidence[salary.evidenceKind]}</small>{salary.source && <><a className="guide-inline-link" href={salary.source} target="_blank" rel="noopener noreferrer">Salary source <ArrowUpRight size={14}/></a><SourceDate publishedAt={salary.publishedAt} checkedAt={salary.verifiedAt}/></>}
  </div>)}</div> : <p>{unavailable} for this role at a verified office.</p>}
    <SalaryTerms className="guide-salary-terms" summary="Understand salary terms"/>
  </Panel>;
}

function ProgrammeCompensation({ bands }) {
  if (!bands.length) return null;
  return <Panel icon={Wallet} title="Employer-published programme compensation" wide>
    <p>These ranges apply to the published programmes in the listed countries.</p>
    {bands.some(band => band.companyId === 'tcs') && <p>TCS says actual compensation depends on relevant experience and job location.</p>}
    <div className="salary-grid">{bands.map(band => <div className="salary-item" key={band.id}>
      <p>{band.companyName} · {band.country} · {band.qualification} · {band.experience}</p>
      <strong>{band.currency} {band.min.toFixed(2)}–{band.max.toFixed(2)} {band.unit}</strong>
      <a className="guide-inline-link" href={band.source.url} target="_blank" rel="noopener noreferrer">
        Employer programme source <ArrowUpRight size={14}/></a>
      <SourceDate publishedAt={band.publishedAt} checkedAt={band.source.verifiedAt}/>
    </div>)}</div>
  </Panel>;
}

function CareerHierarchy({ progression }) {
  return <Panel icon={Network} title="Possible progression">{progression.length ? <ol className="role-path">{progression.map((item, index) => <li key={item}><span>{index + 1}</span>{item}</li>)}</ol> : <p>The source gives no progression path for this role. Browse related roles to compare skills and experience.</p>}</Panel>;
}

export default function RoleDetail() {
  const { id } = useParams();
  const query = useCareerCatalog('/roles/' + encodeURIComponent(id));
  const role = query.data;
  const duties = role?.responsibilities.filter(line => line !== role.description) ?? [];
  return <div className="guide-page container">
    <Link className="guide-back" to="/roles"><ArrowLeft size={16}/>Career roles</Link>
    <CatalogState query={query}/>
    {role && <>
      <header className="role-detail-hero"><span className="guide-icon"><BriefcaseBusiness/></span><div className="guide-crumb"><span>{role.department}</span><ChevronRight size={12}/><span>{role.level}</span></div><h1>{role.name}</h1><p>{role.description}</p>
        <div className="guide-tags"><span className="guide-label">{role.experience}</span>{role.status === 'sample' && <span className="guide-label">Sample career profile</span>}{role.source && <a className="guide-label" href={role.source.url} target="_blank" rel="noopener noreferrer">Role source · Checked {role.source.verifiedAt}</a>}{role.publishedAt && <span className="guide-label">Published {role.publishedAt}</span>}<SaveButton category="roles" id={role.id} label={role.name}/></div>
      </header>
      <div className="guide-detail-grid">
        {duties.length > 0 && <Panel icon={Layers3} title="What the work involves" wide><ul className="guide-checklist">{duties.map(line => <li key={line}><CircleCheck size={18}/>{line}</li>)}</ul></Panel>}
        <Panel icon={GraduationCap} title="Getting started"><h3>Education</h3><p>{role.education || unavailable}</p><h3>Experience</h3><p>{role.experience || unavailable}</p></Panel>
        <Panel icon={BookOpen} title="Skills and certifications"><h3>Technical skills</h3>{role.skills.length ? <div className="guide-tags">{role.skills.map(skill => <SkillCard key={skill} skill={skill}/>)}</div> : <p>{unavailable}</p>}<h3>People skills</h3>{role.softSkills.length ? <div className="guide-tags">{role.softSkills.map(skill => <SkillCard key={skill} skill={skill}/>)}</div> : <p>{unavailable}</p>}{role.certifications.length > 0 && <><h3>Relevant certifications</h3><p>{role.certifications.join(' · ')}</p></>}</Panel>
        <SalaryCard salaries={role.salaries}/>
        <ProgrammeCompensation bands={role.programmeCompensation}/>
        <CareerHierarchy progression={role.progression}/>
        <Panel title="Companies and offices" icon={Building2} wide>{role.postingPlaces?.length > 0 && <p>Locations listed in the employer posting · {role.postingPlaces.join(' · ')}</p>}{role.companies.length ? <ul className="guide-company-list">{role.companies.map(company => <li key={company.id}><div><Link to={'/companies/' + company.id}>{company.name}<ArrowUpRight size={14}/></Link>
          {role.locations.some(loc => loc.companyId === company.id) ? <p><MapPin size={14}/>{role.locations.filter(loc => loc.companyId === company.id).map(loc => loc.city + ', ' + loc.country).join(' · ')}</p> : <p>Office assignment: {unavailable}</p>}</div></li>)}</ul> : <p>{unavailable}</p>}</Panel>
      </div>
      <section className="guide-section"><div className="guide-section-heading"><h2>Related learning resources</h2><Link to="/resources">Browse library<ArrowUpRight size={16}/></Link></div>
        {role.resources.length ? <div className="guide-card-grid">{role.resources.map(item => <LearningResourceCard resource={item} key={item.id}/>)}</div> : <p className="guide-description">Browse the library for courses and documentation by skill.</p>}
      </section>
      <Panel icon={GraduationCap} title="Build your résumé for this role" wide>
        <p>Choose a relevant skill you have used. Describe a project or task, your contribution, and a result you can explain.</p>
        <Link className="guide-inline-link" to="/resume">Get résumé guidance <ArrowUpRight size={14}/></Link>
      </Panel>
    </>}
  </div>;
}
