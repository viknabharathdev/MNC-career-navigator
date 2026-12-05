import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bookmark, KeyRound, ShieldCheck } from 'lucide-react';
import { useStudent } from './StudentContext';
import { privateApi } from './client';
import './workspace.css';

export function WorkspaceHero({ icon: Icon, title, children }) {
  return <header className="workspace-hero"><Icon aria-hidden="true" size={30}/><h1>{title}</h1><p>{children}</p></header>;
}

export function StudentPrivacy() {
  return <section className="bento-card workspace-card" id="student-privacy">
    <h2>Privacy and eligibility</h2>
    <p>Accounts are available to people aged 18 or older. Younger students can browse the public catalogue without an account.</p>
    <p>We use your mobile number to verify sign-in through our identity provider. The app stores an account reference, the privacy notice you accepted, your optional display name and saved items. You can remove saved items, clear your name or delete your account from your profile.</p>
  </section>;
}

function StudentAccountsUnavailable() {
  return <div className="workspace-page container">
    <WorkspaceHero icon={KeyRound} title="Student accounts are temporarily unavailable">
      You can still explore companies, career roles and learning resources without signing in.
    </WorkspaceHero>
    <Link className="btn btn-primary" to="/explore/india">Continue as a guest</Link>
  </div>;
}

export function StudentLogin({ signup = false }) {
  const { session, sessionError, setStudent } = useStudent();
  const [phone, setPhone] = useState('+91 ');
  const [adult, setAdult] = useState(false);
  const [consent, setConsent] = useState(false);
  const [request, setRequest] = useState(null);
  const [clock, setClock] = useState(Date.now);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    if (!request) return;
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [request]);
  const remaining = request ? Math.max(0, Math.ceil((request.expiry - clock) / 1000)) : 0;
  const wait = request ? Math.max(0, Math.ceil((request.cooldown - clock) / 1000)) : 0;
  function applyChallenge(value) {
    const time = Date.now();
    setRequest({ ...value, expiry: time + value.expiresIn * 1000, cooldown: time + value.resendAfter * 1000 });
    setClock(time);
    setCode('');
  }
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (request) {
        const profile = await privateApi('/account/verify', 'POST', { challenge: request.challenge, code });
        setStudent(profile);
        const from = location.state?.from;
        navigate(typeof from === 'string' && /^\/(companies|roles|resources)(?:\/|\?|$)/.test(from) ? from : '/student/profile', { replace: true });
      } else {
        const input = { phone, intent: signup ? 'signup' : 'login',
          ...(signup && { consent: consent ? 'student-privacy-v1' : undefined, adult }) };
        applyChallenge(await privateApi('/account/start', 'POST', input));
        setNotice('If this number can receive a code, it will arrive by SMS.');
      }
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }
  async function resend() {
    setBusy(true);
    setError('');
    try {
      applyChallenge(await privateApi('/account/resend', 'POST', { challenge: request.challenge }));
      setNotice('A new verification request was made.');
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }
  if (session?.enabled === false) return <StudentAccountsUnavailable/>;
  return <div className="workspace-page container">
    <WorkspaceHero icon={KeyRound} title={signup ? 'Create a student account' : 'Student sign-in'}>Save companies, career roles and learning resources to revisit later.</WorkspaceHero>
    <div className="workspace-grid">
      <section className="bento-card workspace-card">
        <h2>{request ? 'Verify your mobile number' : 'Your mobile number'}</h2>
        {sessionError && <p role="alert">{sessionError}</p>}
        {!session && !sessionError && <p role="status">Checking account availability…</p>}
        {session?.fixture && <p>Development preview. Use a synthetic phone number. No SMS will be sent.</p>}
        {session?.enabled && <form className="workspace-form" onSubmit={submit}>
          {!request ? <>
            <label>Mobile number<input name="phone" type="tel" autoComplete="tel" required maxLength={32} value={phone} onChange={e => setPhone(e.target.value)} aria-describedby="phone-format"/></label>
            <p id="phone-format">Use +91 for India, or replace it with your country code.</p>
            {signup && <><label className="workspace-check"><input type="checkbox" required checked={adult} onChange={e => setAdult(e.target.checked)}/>I am 18 years of age or older.</label>
              <label className="workspace-check"><input type="checkbox" required checked={consent} onChange={e => setConsent(e.target.checked)}/>I agree to the student privacy notice on this page.</label></>}
          </> : <>
            <label>Six-digit code<input name="code" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" maxLength={6} value={code} onChange={e => setCode(e.target.value)}/></label>
            <p>{remaining ? 'The code expires in ' + remaining + ' seconds.' : 'This code has expired. Start a new request.'}</p>
          </>}
          {notice && <p role="status">{notice}</p>}
          {error && <p role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={busy || Boolean(request && !remaining)}>{request ? 'Verify and sign in' : 'Send verification code'}</button>
        </form>}
        {request && <div className="workspace-actions">
          <button className="btn" disabled={busy || wait > 0 || !remaining} onClick={resend}>{wait ? 'Resend in ' + wait + 's' : 'Resend code'}</button>
          <button className="btn" disabled={busy} onClick={() => { setRequest(null); setError(''); setNotice(''); }}>Start again</button>
        </div>}
        {session?.enabled && <p><Link to={signup ? '/student/login' : '/student/signup'} state={location.state}>{signup ? 'Already have an account? Sign in' : 'Create a student account'}</Link></p>}
        <p><Link to="/explore/india">Continue as a guest</Link></p>
      </section>
      <StudentPrivacy/>
    </div>
  </div>;
}

const savedGroups = { companies: 'Companies', roles: 'Career roles', resources: 'Learning resources' };
export function StudentProfile() {
  const { student, session, setStudent, saved, savedError, sessionError, save } = useStudent();
  const [name, setName] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => { setName(student?.displayName || ''); }, [student?.displayName]);
  async function act(action) {
    setBusy(true);
    setError('');
    setNotice('');
    try { await action(); } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }
  async function end(path, method, data) {
    await privateApi('/account/' + path, method, data);
    setStudent(null);
    navigate('/', { replace: true });
  }
  if (session?.enabled === false) return <StudentAccountsUnavailable/>;
  return <div className="workspace-page container"><WorkspaceHero icon={Bookmark} title="Student profile">Manage your saved items and privacy settings.</WorkspaceHero>
    {sessionError && <p role="alert">{sessionError}</p>}
    {!session && !sessionError && <p role="status">Opening your profile…</p>}
    {session && !student && <section className="bento-card workspace-card"><h2>Sign in to see your saved items</h2><Link className="btn btn-primary" to="/student/login">Student sign-in</Link></section>}
    {student && <div className="workspace-grid">
      <section className="bento-card workspace-card"><h2>Saved items</h2>
        {savedError && <p role="alert">{savedError}</p>}
        {Object.entries(savedGroups).map(([category, title]) => <div className="workspace-saved" key={category}><h3>{title}</h3>
          {saved.filter(item => item.category === category).length ? <ul>{saved.filter(item => item.category === category).map(item => <li key={item.id}>
            <Link to={category === 'resources' ? '/resources?q=' + encodeURIComponent(item.label) : '/' + category + '/' + item.id}>{item.label}</Link>
            <button className="btn" aria-label={'Remove ' + item.label} disabled={busy || student.deleting} onClick={() => act(() => save(category, item.id, item.label, false))}>Remove</button>
          </li>)}</ul> : <p>No items saved yet.</p>}</div>)}
      </section>
      <section className="bento-card workspace-card">
        <h2>Account settings</h2>
        {student.deleting && <p role="status">Your account deletion is pending. You can retry below.</p>}
        {notice && <p role="status">{notice}</p>}
        {error && <p role="alert">{error}</p>}
        <form className="workspace-form" onSubmit={event => { event.preventDefault(); act(async () => {
          setStudent(await privateApi('/account/profile', 'PUT', { name })); setNotice('Profile updated.');
        }); }}>
          <label>Display name (optional)<input autoComplete="nickname" value={name} onChange={e => setName(e.target.value)} maxLength={80}/></label>
          <button className="btn" disabled={busy || student.deleting}>Save display name</button>
        </form>
        <button className="btn" disabled={busy} onClick={() => act(() => end('logout', 'POST'))}>Sign out</button>
        <details open={student.deleting}><summary><ShieldCheck size={17}/>Delete account</summary>
          <p>This removes your saved items, profile and login. Starting deletion requires a recent sign-in. You can retry a pending deletion while this session is active.</p>
          <form className="workspace-form" onSubmit={event => { event.preventDefault(); act(() => end('profile', 'DELETE', { confirmation })); }}>
            <label>Type DELETE to confirm<input value={confirmation} onChange={e => setConfirmation(e.target.value)} autoComplete="off" maxLength={6} required/></label>
            <button className="btn" disabled={busy || confirmation !== 'DELETE'}>Delete my account</button>
          </form>
        </details>
      </section>
      <StudentPrivacy/>
    </div>}
  </div>;
}
