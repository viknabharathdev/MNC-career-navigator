import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Crosshair, LocateFixed, MapPin, Pencil, Search, X } from 'lucide-react';
import { api } from '../../services/api';
import { unique } from '../../utilities/explorerLocation';

export default function LocationSelector({ origin, onChange }) {
  const [editing, setEditing] = useState(!origin);
  const [term, setTerm] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const request = useRef(0);
  useEffect(() => () => { request.current++; }, []);
  const updateTerm = event => {
    request.current++;
    setTerm(event.target.value);
    setResults(null);
    setError('');
    setBusy('');
  };
  const select = value => {
    request.current++; onChange(value); setEditing(false); setError(''); setBusy(''); setTerm(''); setResults(null);
  };
  const locate = () => {
    const token = ++request.current;
    setError(''); setResults(null);
    if (!navigator.geolocation) { setError('Device location is unavailable in this browser. Search for a place below.'); setBusy(''); return; }
    setBusy('device');
    navigator.geolocation.getCurrentPosition(position => {
      if (request.current !== token) return;
      select({ label: 'Current location', lat: position.coords.latitude, lng: position.coords.longitude });
    }, failure => {
      if (request.current !== token) return;
      setBusy(''); setError(failure.code === 1 ? 'Location permission was declined. Enter a place to continue.' : 'Your device could not find a location. Try searching for a place.');
    }, { timeout: 12000, maximumAge: 300000 });
  };
  const search = async event => {
    event.preventDefault();
    if (!term.trim()) return;
    const token = ++request.current;
    setBusy('search'); setError(''); setResults(null);
    try {
      const data = await api('/locations?q=' + encodeURIComponent(term.trim()));
      if (token === request.current) setResults(data);
    } catch {
      if (token === request.current) setError('Location search is unavailable. Try again or use your device location.');
    } finally { if (token === request.current) setBusy(''); }
  };
  return <section className="ex-location" aria-label="Search origin">
    <div className="ex-location-head"><span className="ex-tile-icon"><LocateFixed size={21}/></span><div><h3>{editing ? 'Where would you like to explore?' : origin?.label}</h3><p>{editing ? 'Choose a starting point for approximate straight-line distances.' : 'Your starting point for nearby offices'}</p></div>
      {!editing && <button className="ex-ghost ex-location-change" onClick={() => setEditing(true)}><Pencil size={15}/> Change</button>}
      {editing && origin && <button className="ex-icon-button ex-location-change" aria-label="Cancel location change" onClick={() => { request.current++; setEditing(false); setError(''); setResults(null); setBusy(''); }}><X size={18}/></button>}
    </div>
    {editing && <div className="ex-location-body"><div className="ex-locate-methods"><button onClick={locate} className="ex-ghost" disabled={busy === 'device'}><Crosshair size={17}/>{busy === 'device' ? 'Locating…' : 'Use device location'}</button><span>or</span>
      <form onSubmit={search} className="ex-location-search"><Search size={17}/><input maxLength={120} aria-label="City, district, state or PIN code" value={term} onChange={updateTerm} placeholder="City, district, state or PIN code" required/><button type="submit" aria-label="Find location" disabled={busy === 'search'}><ArrowRight size={17}/></button></form></div>
      <div aria-live="polite">{error && <p className="ex-message">{error}</p>}{busy === 'search' && <p className="ex-message">Finding places…</p>}{results?.length === 0 && <p className="ex-message">No matching places in the location directory. Try a larger city or use device location.</p>}</div>
      {results?.length > 0 && <ul className="ex-place-list">{results.map((place, i) => <li key={[place.lat,place.lng,i].join(',')}><button onClick={() => select({ label: place.name || place.city, lat: Number(place.lat), lng: Number(place.lng) })}><MapPin size={16}/><span><strong>{place.name || place.city}</strong><small>{unique([place.district,place.state,place.postalCode,place.country,place.attribution]).join(', ')}</small></span><ArrowRight size={16}/></button></li>)}</ul>}
      {origin && <button className="ex-inline-link" onClick={() => { request.current++; onChange(null); setTerm(''); setResults(null); setError(''); setBusy(''); }}>Clear saved starting point</button>}
    </div>}
  </section>;
}
