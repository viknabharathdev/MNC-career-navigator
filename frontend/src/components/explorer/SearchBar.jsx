import { useEffect, useEffectEvent, useState } from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({ query, onSubmit }) {
  const [text, setText] = useState(query);
  const searchAfterPause = useEffectEvent(value => onSubmit(value, true));
  useEffect(() => setText(query), [query]);
  useEffect(() => {
    if (text.trim() === query) return;
    const timer = setTimeout(() => searchAfterPause(text.trim()), 350);
    return () => clearTimeout(timer);
  }, [text, query]);
  return <form className="ex-search" role="search" onSubmit={event => { event.preventDefault(); onSubmit(text.trim()); }}>
    <Search size={18}/><input type="search" aria-label="Search companies" placeholder="Search companies, roles or skills" maxLength={120} value={text} onChange={e => setText(e.target.value)}/>
    {text && <button type="button" className="ex-search-clear" aria-label="Clear search" onClick={() => { setText(''); onSubmit(''); }}><X size={15}/></button>}
    <button className="ex-search-submit" type="submit">Search</button>
  </form>;
}
