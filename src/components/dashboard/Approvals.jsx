import { ShieldCheck } from 'lucide-react';
import { money, statusLabel } from '../../lib/format.js';
import { iconFor } from './icons.js';
export default function Approvals({ approvals, full, onReview, onViewAll, canApprove, busy }) {
  const pending = approvals.filter(a => a.status === 'pending');
  const items = full ? approvals : pending;
  return (
    <section className="bp-card">
      <div className="bp-card-head"><div><h2>Needs your approval <span className="bp-count">{pending.length}</span></h2><p>Stay in control of important decisions.</p></div><ShieldCheck size={21}/></div>
      {items.map(a => { const Icon=iconFor(a.type); return (
        <div className="bp-approval" key={a.id}>
          <div className="bp-row"><div className="bp-event-icon pending"><Icon size={19}/></div><div><strong>{a.title}</strong><small>{a.description}</small></div></div>
          <div className="bp-approval-bottom"><strong>{money(a.amountMinor)}</strong>{a.status === 'pending' && canApprove ? <button className="bp-soft" disabled={busy} onClick={() => onReview(a)}>Review</button> : <span className={'bp-status ' + a.status}>{statusLabel(a.status)}</span>}</div>
        </div>
      ); })}
      {!items.length && <p className="bp-empty">All caught up. No approvals to show.</p>}
      {!full && <button className="bp-link bp-center" onClick={onViewAll}>All approvals</button>}
    </section>
  );
}

