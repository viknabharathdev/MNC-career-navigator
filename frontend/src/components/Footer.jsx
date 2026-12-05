import { Link } from 'react-router-dom';
import { Brand } from './Navbar';
import { explorers, toolkit } from './navigation';
export default function Footer() {
  return <footer className="site-footer"><div className="container footer-inner"><div><Brand/><p>Career discovery for curious students.</p></div>
  <div className="footer-links">{explorers.map(x=><Link to={x.to} key={x.to}>{x.title}</Link>)}</div>
  <div className="footer-links">{[...toolkit,{to:'/assistant',title:'AI Assistant'}].map(x=><Link to={x.to} key={x.to}>{x.title}</Link>)}</div></div></footer>;
}
