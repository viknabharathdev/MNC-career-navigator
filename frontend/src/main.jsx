import React, { Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/Theme';
import './styles/base.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import { StudentProvider } from './account/StudentContext';

const Explore = lazy(()=>import('./pages/Explore'));
const CompanyProfile = lazy(()=>import('./pages/CompanyProfile'));
const Roles = lazy(()=>import('./pages/Roles'));
const RoleDetail = lazy(()=>import('./pages/RoleDetail'));
const Resources = lazy(()=>import('./pages/Resources'));
const Resume = lazy(()=>import('./pages/Resume'));
const Assistant = lazy(()=>import('./pages/Assistant'));
const StudentLogin = lazy(()=>import('./account/Student').then(module => ({ default: module.StudentLogin })));
const StudentProfile = lazy(()=>import('./account/Student').then(module => ({ default: module.StudentProfile })));
const Admin = lazy(()=>import('./management/Admin'));

function MissingPage() {
  return <section className="container py-16"><h1 className="text-3xl font-bold">Page not found</h1><p className="my-4">This address has no matching destination.</p><Link className="btn btn-primary" to="/">Return home</Link></section>;
}
function App() {
  const { pathname } = useLocation();
  const administrative = pathname === '/admin' || pathname.startsWith('/admin/');
  useEffect(() => {
    window.scrollTo({top:0,behavior:'instant'});
    const label = {'/':'Home','/assistant':'AI Assistant','/resources':'Learning resources','/roles':'Career roles','/resume':'Résumé guidance','/explore/nearby':'Nearby companies','/explore/india':'Explore India','/explore/global':'Explore worldwide'}[pathname] ?? (pathname.startsWith('/companies/')?'Company profile':pathname.startsWith('/roles/')?'Career role':'Page');
    const area = administrative ? 'Administration' : pathname.startsWith('/student/') ? 'Student account' : label;
    document.title = area + ' · MNC Career Navigator';
  },[pathname, administrative]);
  return <><a href="#main-content" className="sr-only focus:not-sr-only">Skip to content</a>{!administrative && <Navbar/>}<main id="main-content" tabIndex={-1}><Suspense fallback={<div className="container py-16" role="status">Opening page…</div>}><Routes>
    <Route path="/" element={<Home/>}/><Route path="/explore/:mode" element={<Explore/>}/><Route path="/companies/:id" element={<CompanyProfile/>}/>
    <Route path="/roles" element={<Roles/>}/><Route path="/roles/:id" element={<RoleDetail/>}/><Route path="/resources" element={<Resources/>}/>
    <Route path="/assistant" element={<Assistant/>}/><Route path="/resume" element={<Resume/>}/><Route path="*" element={<MissingPage/>}/>
    <Route path="/student/login" element={<StudentLogin key="login"/>}/>
    <Route path="/student/signup" element={<StudentLogin key="signup" signup/>}/>
    <Route path="/student/profile" element={<StudentProfile/>}/>
    <Route path="/admin/*" element={<Admin/>}/>
  </Routes></Suspense></main>{!administrative && <Footer/>}</>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><ThemeProvider><BrowserRouter><StudentProvider><App/></StudentProvider></BrowserRouter></ThemeProvider></React.StrictMode>);
