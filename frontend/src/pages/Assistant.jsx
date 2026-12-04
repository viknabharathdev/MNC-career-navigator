import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, BookOpen, BriefcaseBusiness, Building2, CornerDownLeft, ExternalLink, MapPin, MessageCircle, RotateCcw, Search, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { readOrigin } from '../utilities/explorerLocation';
import { GuidanceHero } from '../components/GuidanceLayout';

const prompts = [
  [Building2, 'Companies in India', 'Which companies can I explore in Bengaluru?'],
  [BriefcaseBusiness, 'Career paths', 'What skills does a software engineer need?'],
  [BookOpen, 'Learning resources', 'Where can I start learning SQL?']
];

function Answer({ result }) {
  return <div className="assistant-answer"><p className="assistant-source">{result.mode === 'bedrock' ? <Sparkles size={14}/> : <Search size={14}/>}
    {result.mode === 'bedrock' ? 'Bedrock · Career catalog' : 'Career catalog search'}</p><p className="assistant-answer-text">{result.answer}</p>
    <div className="assistant-links">
      {result.companies?.map(item => <Link key={item.id} to={'/companies/' + item.id}><Building2 size={14}/>{item.name}{item.status === 'sample' && ' (sample)'}<ArrowUpRight size={13}/></Link>)}
      {result.roles?.map(item => <Link key={item.id} to={'/roles/' + item.id}><BriefcaseBusiness size={14}/>{item.name}{item.status === 'sample' && ' (sample)'}<ArrowUpRight size={13}/></Link>)}
      {result.resources?.map(item => <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer"><BookOpen size={14}/>{item.title}{item.status === 'sample' && ' (unchecked)'}<ExternalLink size={13}/></a>)}
    </div>
    {!!result.sources?.length && <details className="assistant-sources"><summary>Sources</summary><ul>
      {result.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>{source.verifiedAt && ' · ' + source.verifiedAt}</li>)}
    </ul></details>}
  </div>;
}

export function AIAssistant() {
  const [params] = useSearchParams();
  const [question, setQuestion] = useState(params.get('q') || '');
  const [messages, setMessages] = useState([]);
  const [pending, setPending] = useState(false);
  const [origin] = useState(() => readOrigin());
  const [shareLocation, setShareLocation] = useState(false);
  const current = useRef(null);
  const log = useRef(null);
  const field = useRef(null);
  useEffect(() => () => current.current?.abort(), []);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [messages, pending]);

  async function ask(text) {
    const message = text.trim();
    if (!message || current.current || message.length > 500) return;
    const controller = new AbortController();
    current.current = controller;
    setPending(true);
    setQuestion('');
    setMessages(items => [...items, { type: 'user', text: message }]);
    try {
      const result = await api('/assistant', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({ message, ...(origin && shareLocation ? { lat: origin.lat, lng: origin.lng } : {}) })
      });
      if (!controller.signal.aborted) setMessages(items => [...items, { type: 'answer', result }]);
    } catch {
      if (!controller.signal.aborted) setMessages(items => [...items, { type: 'error', text: message }]);
    } finally {
      if (!controller.signal.aborted) {
        current.current = null;
        setPending(false);
        field.current?.focus();
      }
    }
  }

  return <div className="assistant-layout">
    <section className="assistant-conversation" aria-label="Career conversation"><div className="assistant-bar"><span><MessageCircle size={18}/>Conversation</span>{messages.length > 0 && <button type="button" aria-label="Clear conversation" disabled={pending} onClick={() => setMessages([])}><RotateCcw size={15}/>Clear</button>}</div>
      <div className="assistant-log" ref={log} role="log" aria-live="polite" aria-relevant="additions">
        {!messages.length && <div className="assistant-welcome"><span className="guide-icon"><Sparkles/></span><h2>What would you like to explore?</h2><p>Ask about a company, career path or skill. Answers use the career catalog and link back to the details.</p></div>}
        {messages.map((item, idx) => item.type === 'user' ? <div className="assistant-question" key={idx}>{item.text}</div> : item.type === 'answer' ? <Answer result={item.result} key={idx}/> : <div className="assistant-error" key={idx}><p>The assistant could not reach the catalog.</p><button disabled={pending} onClick={() => ask(item.text)}>Try this question again</button></div>)}
        {pending && <p className="assistant-thinking"><span className="guide-loader"/>Searching the career catalog…</p>}
      </div>
      <form className="assistant-composer" onSubmit={e => { e.preventDefault(); ask(question); }}>
        <textarea rows={2} maxLength={500} ref={field} aria-label="Your career question" value={question} placeholder="Ask a career question…" onChange={e => setQuestion(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(question); } }}/>
        <div><span><CornerDownLeft size={13}/>Enter to send</span><button type="submit" disabled={!question.trim() || pending} aria-label="Send question"><ArrowUp size={20}/></button></div>
      </form>
    </section>
    <aside className="assistant-sidebar"><section className="guide-panel"><h2>Try a question</h2>{prompts.map(([Icon,title,text]) => <button key={title} disabled={pending} className="assistant-prompt" onClick={() => ask(text)}><span className="guide-icon small"><Icon/></span><span><strong>{title}</strong><small>{text}</small></span><ArrowUpRight size={15}/></button>)}</section>
      <section className="guide-panel"><div className="guide-panel-title"><MapPin size={18}/><h2>Nearby suggestions</h2></div>{origin ? <label className="assistant-location"><input type="checkbox" checked={shareLocation} onChange={e => setShareLocation(e.target.checked)}/>Include my selected location ({origin.label})</label> : <><p>Choose a location in the nearby explorer to ask about offices in your area.</p><Link to="/explore/nearby" className="guide-inline-link">Choose location<ArrowUpRight size={15}/></Link></>}</section>
    </aside>
  </div>;
}

export default function Assistant() {
  return <div className="guide-page container"><GuidanceHero kind="assistant" name="AI assistant" title="Your career assistant." description="Explore companies, understand roles and find a place to start learning."/><AIAssistant/></div>;
}
