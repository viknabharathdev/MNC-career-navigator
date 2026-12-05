import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom';
import { Activity, BookOpen, Building2, FileSpreadsheet, LayoutGrid, LockKeyhole, MapPin, Settings, ShieldCheck, UsersRound, Wallet } from 'lucide-react';
import { privateApi } from '../account/client';
import { WorkspaceHero } from '../account/Student';
import { useTheme } from '../context/Theme';
import { catalogueForms, formValues, recordValues } from './fields';
import '../account/workspace.css';
import './admin.css';

const links = [
  ['dashboard', 'Dashboard', LayoutGrid], ['companies', 'Companies', Building2], ['industries', 'Industries', Building2], ['offices', 'Offices', MapPin],
  ['roles', 'Career roles', BookOpen], ['salaries', 'Compensation', Wallet], ['skills', 'Skills', BookOpen],
  ['resources', 'Learning resources', BookOpen], ['sources', 'Sources', BookOpen], ['import', 'CSV import', FileSpreadsheet],
  ['users', 'Student accounts', UsersRound], ['audit-logs', 'Audit log', Activity], ['settings', 'Settings', Settings]
];
const timeLabel = value => value == null ? '—' : new Intl.DateTimeFormat(undefined, { dateStyle:'medium', timeStyle:'short' }).format(Number(value));
const initial = { loading: true, data: null, error: null };

function useAdminData(path, refresh = 0) {
  const [state, setState] = useState(initial);
  useEffect(() => {
    if (!path) return;
    let relevant = true;
    setState(initial);
    privateApi('/admin' + path).then(data => { if (relevant) setState({ loading:false,data,error:null }); })
      .catch(error => { if (relevant) setState({ loading:false,data:null,error }); });
    return () => { relevant = false; };
  }, [path, refresh]);
  return state;
}

function Feedback({ error, loading, notice }) {
  return <>{loading && <p role="status">Loading…</p>}{error && <p role="alert">{error.message || error}</p>}{notice && <p role="status">{notice}</p>}</>;
}

function AdminLogin({ session, update }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [answer, setAnswer] = useState('');
  const [step, setStep] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const passwordStep = step?.stage === 'NEW_PASSWORD_REQUIRED';
  if (session.data?.admin) return <Navigate to="/admin/dashboard" replace/>;
  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const next = step ? await privateApi('/admin/auth/verify', 'POST', { challenge: step.challenge, answer }) :
        await privateApi('/admin/auth/login', 'POST', { email, password });
      setPassword('');
      setAnswer('');
      if (next.admin) {
        update(next.admin);
        navigate('/admin/dashboard', { replace:true });
      } else setStep(next);
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }
  return <div className="container workspace-page admin-login">
    <WorkspaceHero icon={LockKeyhole} title="Administrator sign-in">Use your organisation’s administrator account and authenticator app.</WorkspaceHero>
    <section className="workspace-card bento-card">
      <h2>{step ? passwordStep ? 'Set your password' : 'Verify with your authenticator' : 'Administrator credentials'}</h2>
      <Feedback error={error || session.error} loading={session.loading}/>
      {session.data?.enabled === false && <p>Administrator sign-in is disabled in this environment.</p>}
      {session.data?.fixture && <p>Development preview. Use the configured fixture account and code.</p>}
      {session.data?.enabled && <form className="workspace-form" onSubmit={submit}>
        {!step ? <>
          <label>Administrator email<input type="email" autoComplete="username" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} required/></label>
          <label>Password<input type="password" autoComplete="current-password" maxLength={128} value={password} onChange={e => setPassword(e.target.value)} required/></label>
        </> : <>
          {step.setupKey && <p>Add the following setup key in your authenticator app, then enter the current code. Keep this key private. <code className="admin-setup-key">{step.setupKey}</code></p>}
          {passwordStep ? <label>New password<input type="password" autoComplete="new-password" maxLength={128} value={answer} onChange={e => setAnswer(e.target.value)} required/></label> :
            <label>Authenticator code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={answer} onChange={e => setAnswer(e.target.value)} required/></label>}
        </>}
        <button className="btn btn-primary" disabled={busy}>{step ? 'Verify and continue' : 'Continue to authenticator'}</button>
      </form>}
      {step && <button className="btn" disabled={busy} onClick={() => { setStep(null); setAnswer(''); setError(''); }}>Start again</button>}
      <Link to="/">Return to the public website</Link>
    </section>
  </div>;
}

function AdminNav({ admin, signOut }) {
  const { dark, toggle } = useTheme();
  return <aside className="admin-nav bento-card workspace-card">
    <Link to="/admin/dashboard" className="admin-brand"><ShieldCheck size={21}/>Catalogue admin</Link>
    <p>{admin.role === 'SUPER_ADMIN' ? 'Super administrator' : 'Administrator'}</p>
    <nav aria-label="Administration">{links.filter(([path]) => admin.role === 'SUPER_ADMIN' || !['users','audit-logs'].includes(path))
      .map(([path, name, Icon]) => <NavLink key={path} to={'/admin/' + path}><Icon size={16}/>{name}</NavLink>)}</nav>
    <div className="workspace-actions"><button className="btn" onClick={toggle}>{dark ? 'Light theme' : 'Dark theme'}</button><button className="btn" onClick={signOut}>Sign out</button></div>
    <Link to="/">Public website</Link>
  </aside>;
}

function ChangeQueue({ admin }) {
  const [params, setParams] = useSearchParams();
  const change = params.get('change') || '';
  const [refresh, setRefresh] = useState(0);
  const list = useAdminData('/changes', refresh);
  const detail = useAdminData(change ? '/changes/' + encodeURIComponent(change) : null, refresh);
  const [note, setNote] = useState('');
  const [draftJson, setDraftJson] = useState('');
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const record = detail.data;
  const isOwner = admin.role === 'SUPER_ADMIN';
  useEffect(() => { setEditing(false); setNote(''); setError(''); setNotice(''); }, [change]);
  async function execute(path, method, data, message) {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await privateApi(path, method, data);
      setNotice(message);
      setRefresh(value => value + 1);
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }
  async function transition(action) {
    await execute('/admin/changes/' + change + '/' + action, 'POST', { note }, 'Review state updated.');
  }
  function saveEdits(event) {
    event.preventDefault();
    let entries;
    try { entries = JSON.parse(draftJson); }
    catch { setError('Use valid JSON to edit this draft.'); return; }
    void execute('/admin/changes/' + change, 'PUT', { label: record.label, entries }, 'Draft updated.');
  }
  return <section className="workspace-card bento-card">
    <h2>Drafts and publishing</h2><Feedback error={list.error || detail.error || error} loading={list.loading || Boolean(change && detail.loading)} notice={notice}/>
    {list.data?.length === 0 && <p>Catalogue changes you save will appear here for review.</p>}
    {list.data?.length > 0 && <label className="workspace-form">Select a change
      <select value={change} onChange={e => setParams(e.target.value ? { change:e.target.value } : {})}>
        <option value="">All changes</option>{list.data.map(item => <option value={item.id} key={item.id}>{item.label} · {item.status_name}</option>)}
      </select></label>}
    {record && <div className="admin-change">
      <h3>{record.label}</h3><p>Status · {record.status_name}</p>
      {record.review_note && <p>Review note · {record.review_note}</p>}
      <details><summary>Review record values and sources</summary><pre>{JSON.stringify(record.entries, null, 2)}</pre></details>
      {record.editable && <button className="btn" onClick={() => { setDraftJson(JSON.stringify(record.entries, null, 2)); setEditing(value => !value); }}>{editing ? 'Hide editor' : 'Edit draft'}</button>}
      {record.editable && editing && <form className="workspace-form" onSubmit={saveEdits}>
        <label>Draft records<textarea rows={12} value={draftJson} onChange={e => setDraftJson(e.target.value)} required/></label>
        <button className="btn" disabled={busy}>Save draft edits</button>
      </form>}
      {isOwner && record.status_name === 'review' && <label className="workspace-form">Review note (optional)<textarea value={note} maxLength={500} onChange={e => setNote(e.target.value)}/></label>}
      <div className="workspace-actions">
        {record.editable && record.status_name === 'draft' && <button className="btn btn-primary" disabled={busy} onClick={() => transition('submit')}>Submit for review</button>}
        {isOwner && record.status_name === 'review' && <>
          <button className="btn btn-primary" disabled={busy} onClick={() => transition('approve')}>Approve evidence</button>
          <button className="btn" disabled={busy} onClick={() => transition('reject')}>Return for revision</button>
        </>}
        {isOwner && record.status_name === 'approved' && <button className="btn btn-primary" disabled={busy} onClick={() => transition('publish')}>Publish to public catalogue</button>}
      </div>
    </div>}
  </section>;
}

function Dashboard({ admin }) {
  const metrics = useAdminData('/dashboard');
  const labels = { companies:'Verified companies', offices:'Verified addresses', pins:'Map pins', roles:'Verified career roles',
    resources:'Verified learning resources', students:'Student accounts' };
  return <><WorkspaceHero icon={LayoutGrid} title="Catalogue dashboard">Review student-facing data and manage publication.</WorkspaceHero>
    <Feedback error={metrics.error} loading={metrics.loading}/>
    {metrics.data && <div className="admin-metrics">{Object.entries(labels).map(([key, label]) => <div className="bento-card workspace-card" key={key}><strong>{metrics.data[key]}</strong><p>{label}</p></div>)}</div>}
    <ChangeQueue admin={admin}/>
  </>;
}

function DataField({ field, values, onChange, references, locked }) {
  const { key, label, type, optional, hint } = field;
  const value = values[key] ?? '';
  const common = { name:key, value, required:!optional, onChange:e => onChange(key, e.target.value),
    ...(hint && { 'aria-describedby':'hint-' + key }) };
  const referenceList = { industry:references?.industries, department:references?.departments }[type];
  if (type === 'png') {
    return <div>
      <label>{label} (optional)<input name={key} type="file" accept="image/png" aria-describedby={'hint-' + key}
        onChange={event => {
          const input = event.currentTarget;
          const file = input.files[0];
          input.setCustomValidity('');
          if (!file) return;
          if (file.type !== 'image/png' || file.size > 16384) {
            input.setCustomValidity('Choose a PNG file no larger than 16 KiB.');
            input.reportValidity();
            return;
          }
          const reader = new FileReader();
          reader.addEventListener('load', () => onChange(key, reader.result.split(',')[1]));
          reader.readAsDataURL(file);
        }}/>
        <small id={'hint-' + key}>{hint}</small>
      </label>
      {value && <button type="button" className="btn" onClick={() => onChange(key, '')}>Remove current logo</button>}
    </div>;
  }
  return <label className={['textarea','json','list'].includes(type) ? 'admin-field-wide' : undefined}>{label}{optional && ' (optional)'}
    {referenceList ? <select {...common}><option value="">Choose an option</option>{referenceList.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select> :
      Array.isArray(type) ? <select {...common}><option value="">Choose an option</option>{type.map(item => <option key={item}>{item}</option>)}</select> :
      ['textarea', 'json'].includes(type) ? <textarea {...common} rows={type === 'json' ? 4 : 3}/> :
      <input {...common} type={['number','date','url'].includes(type) ? type : 'text'} readOnly={key === 'id' && locked} {...(type === 'number' && { step:'any' })}/>}
    {hint && <small id={'hint-' + key}>{hint}</small>}
  </label>;
}

function CatalogueEditor({ entity, onChangeKind }) {
  const { title, fields } = catalogueForms[entity];
  const [selected, setSelected] = useState('');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [offset, setOffset] = useState(0);
  const [values, setValues] = useState(() => formValues(entity));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const queryString = new URLSearchParams({ q:search, offset:String(offset) });
  const { data: list, loading, error: listError } = useAdminData('/records/' + entity + '?' + queryString.toString());
  const details = useAdminData(selected ? '/records/' + entity + '/' + encodeURIComponent(selected) : null);
  const references = useAdminData('/references');
  const navigate = useNavigate();
  useEffect(() => {
    if (selected && details.data?.id === selected) setValues(formValues(entity, details.data));
  }, [selected, details.data, entity]);
  function select(id) {
    setSelected(id);
    setValues(formValues(entity));
    setError('');
  }
  async function save(operation) {
    setBusy(true);
    setError('');
    try {
      const record = operation === 'archive' ? { id:selected } : recordValues(entity, values);
      const title = (operation === 'archive' ? 'Archive ' : 'Update ') + (values.name || values.title || values.label || record.id);
      const change = await privateApi('/admin/changes', 'POST', { label:title.slice(0,160), entries:[{ entity, operation, record }] });
      navigate('/admin/dashboard?change=' + change.id);
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }
  const actionIcon = { companies:Building2, offices:MapPin, salaries:Wallet, programmes:Wallet }[entity] || BookOpen;
  return <><WorkspaceHero icon={actionIcon} title={title}>Create records, update existing evidence and send drafts for review.</WorkspaceHero>
    {onChangeKind && <div className="workspace-actions">
      <button className="btn" aria-pressed={entity === 'salaries'} onClick={() => onChangeKind('salaries')}>Office salary ranges</button>
      <button className="btn" aria-pressed={entity === 'programmes'} onClick={() => onChangeKind('programmes')}>National programmes</button>
    </div>}
    <div className="admin-editor">
      <section className="workspace-card bento-card">
        <h2>Published records</h2>
        <form className="workspace-form" onSubmit={e => { e.preventDefault(); setSearch(query); setOffset(0); }}>
          <label>Find by ID or name<input type="search" maxLength={100} value={query} onChange={e => setQuery(e.target.value)}/></label>
          <button className="btn">Search</button>
        </form>
        <Feedback loading={loading} error={listError}/>
        <button className="btn btn-primary" onClick={() => select('')}>New record</button>
        {list?.records.length === 0 && <p>No matching records.</p>}
        <ul className="admin-record-list">{list?.records.map(item => <li key={item.id}><button type="button" className="admin-record" aria-pressed={selected === item.id} onClick={() => select(item.id)}>
          <strong>{item.label}</strong><small>{item.id}{item.data_status ? ' · ' + item.data_status : ''}</small>
        </button></li>)}</ul>
        <div className="workspace-actions">
          {offset > 0 && <button className="btn" onClick={() => setOffset(value => Math.max(0,value-100))}>Previous</button>}
          {list?.more && <button className="btn" onClick={() => setOffset(value => value+100)}>Next</button>}
        </div>
      </section>
      <section className="workspace-card bento-card">
        <h2>{selected ? 'Edit published record' : 'New record'}</h2>
        <Feedback loading={Boolean(selected && details.loading)} error={error || references.error || (selected && details.error)}/>
        {(!selected || details.data?.id === selected && values.id === selected) && <form className="workspace-form" onSubmit={e => { e.preventDefault(); void save('save'); }}>
          <div className="admin-fields">{fields.map(field => <DataField key={field.key} field={field} values={values} references={references.data}
            onChange={(key, value) => setValues(current => ({ ...current, [key]:value }))} locked={Boolean(selected)}/>)}</div>
          <div className="workspace-actions">
            <button className="btn btn-primary" disabled={busy}>Save draft</button>
            {entity === 'companies' && selected && details.data?.data_status !== 'archived' && <button type="button" className="btn" disabled={busy} onClick={() => save('archive')}>Draft archive</button>}
          </div>
        </form>}
      </section>
    </div>
  </>;
}

function ImportPage() {
  const [entity, setEntity] = useState('companies');
  const [csv, setCsv] = useState('');
  const [label, setLabel] = useState('');
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  function update(value) { setCsv(value); setPreview(null); setError(''); }
  async function upload(event) {
    const [file] = event.target.files;
    if (!file) return;
    if (file.size > 100_000) { setError('Choose a file under 100 kB.'); return; }
    try { update(await file.text()); } catch { setError('The CSV file could not be read.'); }
  }
  async function run(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (preview) {
        const result = await privateApi('/admin/import/draft', 'POST', { entity, csv, label });
        navigate('/admin/dashboard?change=' + result.id);
      } else setPreview(await privateApi('/admin/import/preview', 'POST', { entity, csv }));
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }
  const headings = catalogueForms[entity].fields.map(item => item.key).join(',');
  return <><WorkspaceHero icon={FileSpreadsheet} title="Bulk CSV import">Preview new records and resolve duplicates before creating a review draft.</WorkspaceHero>
    <div className="workspace-grid">
      <section className="workspace-card bento-card"><h2>Import records</h2><Feedback error={error}/>
        <form className="workspace-form" onSubmit={run}>
          <label>Record type<select value={entity} disabled={busy} onChange={e => { setEntity(e.target.value); setPreview(null); setError(''); }}>
            {Object.entries(catalogueForms).map(([key, item]) => <option key={key} value={key}>{item.title}</option>)}
          </select></label>
          <label>CSV file (optional)<input type="file" disabled={busy} accept=".csv,text/csv" onChange={upload}/></label>
          <label>CSV contents<textarea rows={9} value={csv} onChange={e => update(e.target.value)} maxLength={100_000} disabled={busy} required/></label>
          {preview && <label>Draft title<input value={label} onChange={e => setLabel(e.target.value)} maxLength={160} required/></label>}
          <button className="btn btn-primary" disabled={busy}>{preview ? 'Create import draft' : 'Preview import'}</button>
        </form>
      </section>
      <section className="workspace-card bento-card"><h2>{preview ? 'Import preview' : 'CSV format'}</h2>
        {preview ? <><p role="status">{preview.count} new records passed duplicate and relationship checks.</p>
          <ul className="admin-record-list">{preview.preview.map(item => <li key={item.id}>{item.label} · {item.id}</li>)}</ul></> :
          <><p>Import up to 100 records of one type. Include a header row. Put linked records in JSON arrays and quote cells that contain commas.</p>
            <pre>{headings}</pre><button className="btn" disabled={busy || Boolean(csv)} onClick={() => update(headings + '\n')}>Insert headings</button></>}
      </section>
    </div>
  </>;
}

function UsersPage() {
  const { data, error, loading } = useAdminData('/users');
  const [notice, setNotice] = useState('');
  const [failed, setFailed] = useState('');
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState('');
  async function revoke(event) {
    event.preventDefault();
    setBusy(true);
    setFailed('');
    setNotice('');
    try {
      await privateApi('/admin/users/' + selected + '/revoke', 'POST');
      setNotice('Student sessions revoked.');
      setSelected('');
    } catch (issue) { setFailed(issue.message); }
    finally { setBusy(false); }
  }
  return <><WorkspaceHero icon={UsersRound} title="Student accounts">Support students using account references and revoke sessions when needed.</WorkspaceHero>
    <section className="workspace-card bento-card"><h2>Recent accounts</h2><Feedback error={error || failed} loading={loading} notice={notice}/>
      {data?.length === 0 && <p>No student accounts yet.</p>}
      {data?.length > 0 && <form className="workspace-form" onSubmit={revoke}>
        <label>Choose an account<select required value={selected} onChange={e => setSelected(e.target.value)}>
          <option value="">Choose an account</option>
          {data.map(item => <option value={item.id} key={item.id}>{item.id} · {timeLabel(item.consent_at)}{item.deleting ? ' · Deletion pending' : ''}</option>)}
        </select></label>
        <p>Revoking a session signs the student out. They can sign in again with their verified phone number.</p>
        <button className="btn" disabled={busy || !selected}>Revoke selected sessions</button>
      </form>}
    </section>
  </>;
}

function AuditPage() {
  const { data, error, loading } = useAdminData('/audit-logs');
  return <><WorkspaceHero icon={Activity} title="Audit log">Review recent catalogue changes and administrative account activity.</WorkspaceHero>
    <section className="workspace-card bento-card"><h2>Latest actions</h2><Feedback error={error} loading={loading}/>
      {data?.length === 0 && <p>No activity recorded.</p>}
      {data?.length > 0 && <ul className="admin-audit-list">{data.map(row => <li key={row.id}>
        <strong>{row.action_name.replaceAll('_',' ')}</strong><p>{timeLabel(row.occurred_at)} · {row.actor_role}</p>
        <small>Actor {row.actor_id}{row.target_id && ' · Target ' + row.target_id}</small>
      </li>)}</ul>}
    </section>
  </>;
}

function SettingsPage() {
  return <><WorkspaceHero icon={Settings} title="Administration settings">Manage catalogue policy and find owner-controlled security settings.</WorkspaceHero>
    <div className="workspace-grid"><section className="workspace-card bento-card"><h2>Evidence standards</h2>
      <p>Use dated sources for addresses, map coordinates, role associations and compensation. Keep national programme bands in their own section.</p>
      <Link to="/admin/sources">Manage source references</Link><Link to="/admin/dashboard">Review open drafts</Link>
    </section><section className="workspace-card bento-card"><h2>Access policy</h2>
      <p>Owner-managed Cognito groups control administrator access. Authenticator MFA is required. Students manage their own account data and deletion.</p>
    </section></div>
  </>;
}

export default function Admin() {
  const [session, setSession] = useState(initial);
  const [signoutError, setSignoutError] = useState('');
  const [salaryKind, setSalaryKind] = useState('salaries');
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    privateApi('/admin/auth/session').then(data => { if (active) setSession({ loading:false,data,error:null }); })
      .catch(error => { if (active) setSession({ loading:false,data:null,error }); });
    return () => { active = false; };
  }, []);
  const admin = session.data?.admin;
  function update(value) { setSession(current => ({ ...current, data:{ ...current.data, admin:value } })); }
  async function signOut() {
    setSignoutError('');
    try { await privateApi('/admin/auth/logout', 'POST'); update(null); navigate('/admin/login', { replace:true }); }
    catch (issue) { setSignoutError(issue.message); }
  }
  if (session.loading) return <div className="container workspace-page"><p role="status">Checking administrator access…</p></div>;
  if (!admin) return <Routes><Route path="login" element={<AdminLogin session={session} update={update}/>}/><Route path="*" element={<Navigate to="/admin/login" replace/>}/></Routes>;
  const isOwner = admin.role === 'SUPER_ADMIN';
  return <div className="container workspace-page admin-layout">
    <AdminNav admin={admin} signOut={signOut}/>
    <div className="admin-main">
      <Feedback error={signoutError}/>
      <Routes>
        <Route index element={<Navigate to="dashboard" replace/>}/>
        <Route path="login" element={<Navigate to="/admin/dashboard" replace/>}/>
        <Route path="dashboard" element={<Dashboard admin={admin}/>}/>
        {['companies','offices','roles','skills','resources','sources'].map(entity =>
          <Route key={entity} path={entity} element={<CatalogueEditor key={entity} entity={entity}/>}/>)}
        <Route path="salaries" element={<CatalogueEditor key={salaryKind} entity={salaryKind} onChangeKind={setSalaryKind}/>}/>
        <Route path="import" element={<ImportPage/>}/>
        <Route path="users" element={isOwner ? <UsersPage/> : <Navigate to="/admin/dashboard" replace/>}/>
        <Route path="audit-logs" element={isOwner ? <AuditPage/> : <Navigate to="/admin/dashboard" replace/>}/>
        <Route path="settings" element={<SettingsPage/>}/>
        <Route path="*" element={<Navigate to="/admin/dashboard" replace/>}/>
      </Routes>
    </div>
  </div>;
}
