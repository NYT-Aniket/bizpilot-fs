import { useState } from 'react';
import { Search, Download } from 'lucide-react';
import { dateLabel, statusLabel } from '../../lib/format.js';
import { iconFor } from './icons.js';
import Dropdown from './Dropdown';
export default function ActivityTable({ activity, full = false, onViewAll, onExport, initialQuery = '' }) {
  const [query,setQuery] = useState(initialQuery);
  const [status,setStatus] = useState('all');
  const filtered = activity.filter(a => (status === 'all' || status === a.status) && (a.title + ' ' + a.description + ' ' + a.outcome).toLowerCase().includes(query.toLowerCase()));
  return (
    <section className="bp-card">
      <div className="bp-card-head"><div><h2>Recent activity</h2><p>Work handled by your operations system.</p></div>{full ? <button className="bp-link" onClick={onExport}><Download size={16}/> Export CSV</button> : <button className="bp-link" onClick={onViewAll}>View all</button>}</div>
      {full && <div className="bp-toolbar"><label className="bp-search"><Search size={18}/><input aria-label="Search activity" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search activity"/></label><Dropdown label="Filter activity status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'All statuses' }, ...['completed','recovered','pending','approved','declined','requested'].map(s => ({ value: s, label: statusLabel(s) }))]} /></div>}
      <div className="bp-table-wrap">
        <table><thead><tr><th>Activity</th><th>Time</th><th>Outcome</th><th>Status</th></tr></thead><tbody>
          {(full ? filtered : filtered.slice(0,4)).map(a => { const Icon = iconFor(a.type); return <tr key={a.id}><td><div className="bp-row"><div className={'bp-event-icon ' + a.status}><Icon size={18}/></div><div><strong>{a.title}</strong><small>{a.description}</small></div></div></td><td className="bp-muted">{dateLabel(a.occurredAt)}</td><td>{a.outcome}</td><td><span className={'bp-status ' + a.status}>{statusLabel(a.status)}</span></td></tr>; })}
        </tbody></table>
      </div>
      {!filtered.length && <p className="bp-empty">No matching activity.</p>}
    </section>
  );
}

