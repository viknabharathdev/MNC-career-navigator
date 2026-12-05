import { createContext, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { privateApi } from './client';
import './workspace.css';

const StudentContext = createContext(null);
export const useStudent = () => useContext(StudentContext);

export function StudentProvider({ children }) {
  const [session, setSession] = useState(null);
  const [saved, setSaved] = useState([]);
  const [savedError, setSavedError] = useState('');
  const [sessionError, setSessionError] = useState('');
  const student = session?.student;
  useEffect(() => {
    let active = true;
    privateApi('/account/session').then(data => { if (active) setSession(data); })
      .catch(error => { if (active) setSessionError(error.message); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!student?.id || student.deleting) return;
    let active = true;
    setSavedError('');
    privateApi('/account/bookmarks').then(data => { if (active) setSaved(data); })
      .catch(error => { if (active) setSavedError(error.message); });
    return () => { active = false; };
  }, [student?.id, student?.deleting]);
  function setStudent(profile) {
    if (!profile || profile.deleting) setSaved([]);
    setSession(current => ({ ...current, student: profile }));
  }
  async function save(category, id, label, value) {
    await privateApi(`/account/bookmarks/${category}/${encodeURIComponent(id)}`, 'PUT', { saved: value });
    setSaved(items => {
      const remaining = items.filter(item => item.category !== category || item.id !== id);
      return value ? [{ category, id, label }, ...remaining] : remaining;
    });
  }
  return <StudentContext.Provider value={{ session, student, setStudent, saved, savedError, sessionError, save }}>{children}</StudentContext.Provider>;
}

export function SaveButton({ category, id, label }) {
  const { session, student, saved, save } = useStudent();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!session?.enabled) return null;
  if (!student) return <Link className="btn" to="/student/login" state={{ from: location.pathname + location.search }}><Bookmark size={16}/>Sign in to save</Link>;
  const selected = saved.some(item => item.category === category && item.id === id);
  async function toggle() {
    setBusy(true);
    setError('');
    try { await save(category, id, label, !selected); } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }
  return <span className="career-save"><button type="button" className="btn" aria-pressed={selected} disabled={busy || student.deleting} onClick={toggle}>
    <Bookmark size={16} fill={selected ? 'currentColor' : 'none'}/>{selected ? 'Saved' : 'Save'}
  </button>{error && <small role="alert">{error}</small>}</span>;
}
