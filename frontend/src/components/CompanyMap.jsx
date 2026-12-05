import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import boundaries from '../assets/country-boundaries.svg';
import '../styles/map.css';

const WORLD = 360;
const MAX_LATITUDE = 85.05112878;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const wrap = x => ((x % WORLD) + WORLD) % WORLD;
const offset = (x, center) => wrap(x - center + 180) - 180;

function coordinates(point) {
  return point && Number.isFinite(point.lat) && Number.isFinite(point.lng)
    && Math.abs(point.lat) <= 90 && Math.abs(point.lng) <= 180;
}

// The bundled country geometry uses the same spherical Mercator projection.
function project({ lat, lng }) {
  const radians = clamp(lat, -MAX_LATITUDE, MAX_LATITUDE) * Math.PI / 180;
  return { x: wrap(lng + 180), y: 180 - Math.asinh(Math.tan(radians)) * 180 / Math.PI };
}

function fitCamera(mode, places, origin, size) {
  let corners;
  let anchor = 180;
  if (mode === 'global') {
    corners = [{ x: 0, y: 72 }, { x: 360, y: 246 }];
  } else if (mode === 'nearby' && coordinates(origin)) {
    corners = [project(origin), ...places];
    anchor = corners[0].x;
    corners = corners.map(p => ({ ...p, x: anchor + offset(p.x, anchor) }));
  } else {
    corners = [project({ lat: 36, lng: 67 }), project({ lat: 6, lng: 98 }), ...places];
  }
  const xs = corners.map(p => p.x), ys = corners.map(p => p.y);
  const west = Math.min(...xs), east = Math.max(...xs);
  const north = Math.min(...ys), south = Math.max(...ys);
  const scale = Math.min((size.width - 48) / Math.max(1.5, east - west),
    (size.height - 70) / Math.max(1.5, south - north));
  return { x: wrap((west + east) / 2), y: (north + south) / 2, scale: Math.max(0.1, scale) };
}

function screenPoint(point, camera, size) {
  return { x: size.width / 2 + offset(point.x, camera.x) * camera.scale,
    y: size.height / 2 + (point.y - camera.y) * camera.scale };
}

function groupMarkers(places, camera, size) {
  const clusters = [];
  for (const place of places) {
    const { x, y } = screenPoint(place, camera, size);
    if (x < 0 || x > size.width || y < 0 || y > size.height) continue;
    // Anchor on an actual office coordinate. Zooming separates nearby offices.
    const cluster = clusters.find(c => Math.hypot(c.x - x, c.y - y) < 34);
    if (cluster) cluster.places.push(place);
    else clusters.push({ x, y, places: [place] });
  }
  return clusters;
}

function OfficeMap({ offices, origin, mode }) {
  const frame = useRef(null);
  const drag = useRef(null);
  const [size, setSize] = useState({ width: 720, height: 380 });
  const [customCamera, setCamera] = useState(null);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const activePlaces = useMemo(() => offices.filter(coordinates).map(office =>
    ({ ...office, ...project(office) })), [offices]);
  const fitted = fitCamera(mode, activePlaces, origin, size);
  const camera = customCamera || fitted;
  const clusters = groupMarkers(activePlaces, camera, size);
  const selected = activePlaces.filter(o => selectedKeys.includes(o.key));
  const originPoint = coordinates(origin) ? screenPoint(project(origin), camera, size) : null;

  useEffect(() => {
    const el = frame.current;
    const resize = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    return () => observer.disconnect();
  }, []);

  function zoom(factor) {
    setCamera({ ...camera, scale: clamp(camera.scale * factor, fitted.scale, fitted.scale * 16) });
  }
  function pan(dx, dy, from = camera) {
    setCamera({ ...from, x: wrap(from.x + dx / from.scale),
      y: clamp(from.y + dy / from.scale, 0, WORLD) });
  }
  function navigate(e) {
    if (e.currentTarget !== e.target) return;
    const keys = { ArrowLeft: [-64, 0], ArrowRight: [64, 0], ArrowUp: [0, -64], ArrowDown: [0, 64] };
    if (keys[e.key]) { e.preventDefault(); pan(...keys[e.key]); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoom(1.7); }
    else if (e.key === '-') { e.preventDefault(); zoom(1 / 1.7); }
    else if (e.key === 'Home') { e.preventDefault(); setCamera(null); }
  }
  function beginDrag(e) {
    if (e.button !== 0 || !e.isPrimary || e.target.closest('button, a')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, camera };
  }
  function moveDrag(e) {
    if (e.isPrimary && drag.current) pan(drag.current.x - e.clientX, drag.current.y - e.clientY, drag.current.camera);
  }

  const left = camera.x - size.width / (2 * camera.scale);
  const top = camera.y - size.height / (2 * camera.scale);
  const worldWidth = size.width / camera.scale;
  const worldHeight = size.height / camera.scale;
  const firstWorld = Math.floor(left / WORLD);
  const lastWorld = Math.floor((left + worldWidth) / WORLD);

  return <section className="cn-office-map" aria-label="Company office map">
    <div className="cn-map-frame" ref={frame} tabIndex={0}
      role="group" aria-label="Interactive office map. Use arrow keys to pan, plus or minus to zoom, and Home to fit all offices."
      onKeyDown={navigate} onPointerDown={beginDrag} onPointerMove={moveDrag}
      onLostPointerCapture={() => { drag.current = null; }}>
      <svg className="cn-map-geography" aria-hidden="true" viewBox={[left, top, worldWidth, worldHeight].join(' ')}>
        {Array.from({ length: lastWorld - firstWorld + 1 }, (_, i) => firstWorld + i).map(i =>
          <use key={i} x={i * WORLD} href={boundaries + '#countries'} />)}
      </svg>
      {originPoint && <span className="cn-map-origin" style={{ left: originPoint.x, top: originPoint.y }}
        aria-label={origin?.label || 'Selected location'} />}
      {clusters.map(({ x, y, places }) => {
        const first = places[0], count = places.length;
        const name = count === 1 ? first.companyName + ' · ' + first.city : count + ' offices near ' + first.city;
        return <button key={first.key} type="button" aria-label={name} title={name}
          aria-pressed={places.some(p => selectedKeys.includes(p.key))}
          className={'cn-map-marker' + (count > 1 ? ' is-cluster' : '')}
          style={{ left: x, top: y }} onClick={() => setSelectedKeys(places.map(p => p.key))}>
          {count > 1 ? count : <span className="cn-marker-dot" />}
        </button>;
      })}
      <span className="cn-map-north" aria-hidden="true">▴<small>N</small></span>
      <div className="cn-map-controls" role="group" aria-label="Map controls">
        <button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => zoom(1.7)}
          disabled={camera.scale >= fitted.scale * 16}>+</button>
        <button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => zoom(1 / 1.7)}
          disabled={camera.scale <= fitted.scale}>−</button>
        <button type="button" title="Fit map" aria-label="Fit map" onClick={() => setCamera(null)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7">
            <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5" />
          </svg>
        </button>
      </div>
      {activePlaces.length === 0 && <span className="cn-map-empty">No offices to display in this area.</span>}
      <span className="cn-map-attribution">Map data · Natural Earth{offices.some(office => office.coordinateSource?.label.includes('OpenStreetMap')) && ' · © OpenStreetMap contributors'}</span>
    </div>
    <div className="cn-map-info">
      <div className="cn-map-legend">
        <span><i />Office</span>
        {originPoint && <span><i className="cn-map-key-origin" />Selected location</span>}
      </div>
      {activePlaces.length > 0 && !selected.length && <small>Select a marker to see office details.</small>}
    </div>
    {selected.length > 0 && <div className="cn-map-details" aria-live="polite">
      <ul>{selected.map(o => <li key={o.key}>
        <Link to={'/companies/' + encodeURIComponent(o.companyId)}>{o.companyName} <span aria-hidden="true">↗</span></Link>
        <span>{[o.city, o.country].filter(Boolean).join(', ')}{Number.isFinite(o.distanceKm)
          && ' · ≈ ' + Math.round(o.distanceKm).toLocaleString() + ' km'}</span>
      </li>)}</ul>
    </div>}
  </section>;
}

export default function CompanyMap({ offices = [], origin, mode = 'global' }) {
  const context = JSON.stringify([mode, origin?.lat, origin?.lng, offices.map(o => [o.key, o.lat, o.lng])]);
  return <OfficeMap key={context} offices={offices} origin={origin} mode={mode} />;
}
