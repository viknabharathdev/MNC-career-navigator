import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Sparkles, Moon, Sun, ChevronDown, Menu, X, UserRound } from 'lucide-react';
import { useStudent } from '../account/StudentContext';
import { useTheme } from '../context/Theme';
import { explorers, toolkit } from './navigation';
import '../styles/navigation.css';

export function Brand() {
  return <Link className="brand" to="/" aria-label="MNC Career Navigator home"><img alt="" width="39" height="39" src="/compass.svg"/><span><strong>MNC</strong> Career Navigator</span></Link>;
}
export default function Navbar() {
  const [open,setOpen] = useState(''), [mobile,setMobile] = useState(false);
  const nav = useRef(null), location = useLocation(), {dark,toggle} = useTheme();
  const { session, student } = useStudent();
  useEffect(() => { setOpen(''); setMobile(false); }, [location.key]);
  useEffect(() => {
    function outside(e) { if (!nav.current?.contains(e.target)) { setOpen(''); setMobile(false); } }
    function esc(e) { if(e.key === 'Escape') {setOpen('');setMobile(false);} }
    document.addEventListener('pointerdown',outside); document.addEventListener('keydown',esc);
    return () => {document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',esc);};
  }, []);
  function group(label,items,active) {
    return <div className="nav-group" key={label}>
      <button type="button" aria-expanded={open===label} className={'nav-link '+(active?'current':'')} onClick={()=>setOpen(open===label?'':label)}>{label}<ChevronDown size={13}/></button>
      {open===label && <div className="nav-pop">{items.map(({to,title,icon:Icon})=><Link key={to} to={to}><Icon size={17}/>{title}</Link>)}</div>}
    </div>;
  }
  return <header className="site-header" ref={nav}><div className="container nav-inner"><Brand/>
    <nav aria-label="Main navigation" className={'main-nav '+(mobile?'expanded':'')}>
      <NavLink to="/" end className={({isActive})=>'nav-link '+(isActive?'current':'')}>Home</NavLink>
      {group('Explore',explorers,/^\/(explore|companies)/.test(location.pathname))}
      {group('Career toolkit',toolkit,/^\/(roles|resources|resume)/.test(location.pathname))}
      {session?.enabled && !student && group('Student account', [
        {to:'/student/login', title:'Sign in', icon:UserRound},
        {to:'/student/signup', title:'Create an account', icon:UserRound}
      ], location.pathname.startsWith('/student/'))}
    </nav>
    <div className="nav-actions"><button type="button" className="theme-switch" aria-label={dark?'Use light theme':'Use dark theme'} title={dark?'Use light theme':'Use dark theme'} onClick={toggle}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button>
    <Link to="/assistant" className="assistant-shortcut"><Sparkles size={16}/>AI Assistant</Link>
    {session?.enabled && <Link className="theme-switch" to={student ? '/student/profile' : '/student/login'} aria-label={student ? 'Student profile' : 'Student sign-in'} title={student ? 'Student profile' : 'Student sign-in'}><UserRound size={18}/></Link>}
    <button className="mobile-menu theme-switch" onClick={()=>setMobile(!mobile)} aria-label={mobile?'Close navigation':'Open navigation'} aria-expanded={mobile}>{mobile?<X/>:<Menu/>}</button></div>
  </div></header>;
}
