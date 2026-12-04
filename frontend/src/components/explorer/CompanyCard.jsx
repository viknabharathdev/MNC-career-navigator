import { ArrowUpRight, Building2, MapPin } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { formatDistance, unique } from '../../utilities/explorerLocation';
import CompanyMark from './CompanyMark';

export default function CompanyCard({ company, nearby }) {
  const location = useLocation();
  const offices = company.locations || [];
  const cities = unique(offices.map(office => office.city));
  return <Link className="ex-company" to={'/companies/' + encodeURIComponent(company.id)} state={{ explorer: location.pathname + location.search }}>
    <div className="ex-card-top"><CompanyMark company={company}/><span className="ex-card-open"><ArrowUpRight size={18}/></span></div>
    <div className="ex-card-title"><span className="ex-category">{company.industry}{company.status === 'sample' && ' · Sample'}</span><h3>{company.name}</h3></div>
    <p className="ex-clamp">{company.description}</p>
    <div className="ex-card-meta"><span><Building2 size={15}/>{company.type}</span><span><MapPin size={15}/>{nearby && company.distanceKm != null ? formatDistance(company.distanceKm) + ' away' : cities.slice(0, 2).join(' · ') || company.headquarters}{(!nearby && cities.length > 2) && ' +' + (cities.length - 2)}</span></div>
  </Link>;
}
