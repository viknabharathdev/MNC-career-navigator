import { useState } from 'react';

const brandNames = {
  microsoft: 'Microsoft', amazon: 'amazon', infosys: 'Infosys', google: 'G', tcs: 'tcs', accenture: '>', ibm: 'IBM', salesforce: 'sf', oracle: 'O', apple: 'A', wipro: 'W', sap: 'SAP', nvidia: 'N', cisco: 'cisco', dell: 'DELL', intel: 'intel',
};

export default function CompanyMark({ company }) {
  const [failedLogo, setFailedLogo] = useState(null);
  const key = company.id?.toLowerCase();
  const label = brandNames[key] || company.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('');
  const showLogo = company.hasLogo && failedLogo !== key;
  return <span className={'ex-brand ex-brand-' + key} aria-hidden="true">
    {showLogo ? <img src={'/api/companies/' + encodeURIComponent(key) + '/logo'} alt="" loading="lazy" decoding="async" onError={() => setFailedLogo(key)}/> :
      key === 'microsoft' ? <span className="ex-window"><i/><i/><i/><i/></span> : <span className={label.length > 3 ? 'ex-wordmark' : ''}>{label}</span>}
  </span>;
}
