import { Plus } from 'lucide-react';
import { iconFor } from './icons.js';
export default function Workflows({ workflows, onToggle, onRequest, permissions, busy }) {
  return (
    <section className="bp-card">
      <div className="bp-card-head"><div><h2>Automations</h2><p>{workflows.filter(w => w.active).length} active workflows</p></div>{permissions.requestTask && <button className="bp-link" onClick={onRequest} disabled={busy}><Plus size={17}/> Request workflow</button>}</div>
      {workflows.map(w => { const Icon=iconFor(w.type); return (
        <div className="bp-workflow" key={w.id}>
          <div className="bp-row"><div className="bp-event-icon"><Icon size={19}/></div><div><strong>{w.name}</strong><small>{w.description}</small></div></div>
          <span className="bp-muted bp-runs">{w.runs} runs</span>
          <button className={'bp-switch ' + (w.active ? 'on' : '')} role="switch" aria-checked={w.active} aria-label={w.name} disabled={busy || !permissions.manageWorkflows} onClick={() => onToggle(w)}><span/></button>
        </div>
      ); })}
      {!workflows.length && <p className="bp-empty">No workflows configured.</p>}
    </section>
  );
}

