import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Compass, Crosshair, Sparkles, Globe2, MapPin, Navigation2, BookOpen, Route } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { BentoGrid, BentoCard } from '../components/BentoGrid';
import { explorers, toolkit } from '../components/navigation';
import { useCatalog } from '../components/explorer/useCatalog';
import '../styles/home.css';

function WorldAtlas() {
  return <div className="world-atlas" aria-label="Illustrated world atlas connecting San Francisco, London, Bengaluru and Tokyo" role="img">
    <div className="atlas-latitudes" aria-hidden="true"/>
    <div className="atlas-north" aria-hidden="true"><span>N</span><Navigation2 size={20}/></div>
    <div className="map-sheet"><img src="/art/world-atlas.webp" alt="" fetchPriority="high"/>
      {['San Francisco','London','Bengaluru','Tokyo'].map((city,i)=><span key={city} className={'map-label city-'+i}>{city}</span>)}
    </div>
    <div className="atlas-caption"><Crosshair size={13}/>World atlas <i/> Office locations</div>
  </div>;
}
function Hero() {
  const reduced = useReducedMotion();
  return <section className="hero">
    <div className="hero-content"><div className="hero-kicker"><span/> STUDENT CAREER DISCOVERY</div>
      <h1>Discover<br/>opportunities you<br/><em>never knew existed.</em></h1>
      <p>Explore companies, uncover career paths and find the skills to get you there. Your journey starts here.</p>
      <div className="hero-actions"><Link to="/explore/nearby" className="hero-primary">Explore companies <ArrowRight size={16}/></Link><Link className="hero-secondary" to="/assistant"><Sparkles size={16}/> Ask AI Assistant</Link></div>
    </div>
    <motion.div className="atlas-motion" initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={{duration:.5}}><WorldAtlas/></motion.div>
  </section>;
}
function Wordmark({id, name}) {
  return <span className={'wordmark wm-'+id}>{id==='microsoft' && <i className="microsoft-symbol"/>}{id==='accenture' && <i>›</i>}{name}</span>;
}
function Brands({ summary }) {
  const brandNames = summary.featured.map(company => company.name);
  return <div className="brands"><div className="brands-label"><strong>{summary.companies} companies</strong><br/>{summary.offices} offices · {summary.roles} roles</div>
    {brandNames.length > 0 && <div className="brand-window" role="img" aria-label={brandNames.join(', ')}><div className="brand-stream" aria-hidden="true">{[0,1].map(n=><div className="brand-group" key={n}>{summary.featured.map(company=><Wordmark {...company} key={company.id}/>)}</div>)}</div></div>}</div>;
}
function SectionTop({icon:Icon,label,title,detail}) {
  return <div className="section-top"><div className="section-prefix"><Icon size={14}/>{label}</div><div className="section-title-row"><h2>{title}</h2>{detail && <p>{detail}</p>}</div></div>;
}
function HomeExplorers() {
  return <section className="home-explorers" aria-labelledby="explorers-heading">
    <div className="section-top"><div className="section-prefix"><Compass size={14}/>Company explorers</div>
      <div className="section-title-row"><h2 id="explorers-heading">Where will you explore?</h2><p>Three ways to discover your next possibility.</p></div></div>
    <BentoGrid className="explorer-tiles">{explorers.map(({to,title,art,scope,description,icon:Icon})=><BentoCard as={Link} to={to} key={to} className={'explorer-tile tile-'+art}>
      <div className="tile-visual"><div className="art-grid"/><span className="scope-pill"><Icon size={12}/>{scope}</span><img alt="" loading="lazy" src={'/art/'+art+'.png'}/></div>
      <div className="tile-copy"><div className="tile-title"><h3>{title}</h3><span><ArrowUpRight size={18}/></span></div><p>{description}</p></div>
    </BentoCard>)}</BentoGrid>
  </section>;
}
function Toolkit() {
  return <section className="home-toolkit"><SectionTop icon={Route} label="Career toolkit" title="Build your career direction"/>
    <BentoGrid className="toolkit-grid">{[...toolkit,{to:'/assistant',icon:Sparkles,title:'AI career assistant',description:'Ask a question and explore relevant companies, roles and resources.'}].map(({to,icon:Icon,title,description})=><BentoCard as={Link} to={to} key={to} className="toolkit-tile"><span className="toolkit-icon"><Icon size={22}/></span><h3>{title} <ArrowUpRight size={16}/></h3><p>{description}</p></BentoCard>)}</BentoGrid>
  </section>;
}
export default function Home() {
  const summary = useCatalog('/catalogue-summary');
  return <div className="container home-page"><Hero/>{summary.data && <Brands summary={summary.data}/>}<HomeExplorers/><Toolkit/></div>;
}
