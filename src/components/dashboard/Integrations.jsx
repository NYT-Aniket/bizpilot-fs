import { Plug } from 'lucide-react';
import { statusLabel } from '../../lib/format.js';
export default function Integrations({ integrations, onConfigure }) {
  return <section className="bp-card"><div className="bp-card-head"><div><h2>Your connected tools</h2><p>Manage the systems BizPilot can work with.</p></div></div>
    {integrations.map(i => <div className="bp-workflow" key={i.id}><div className="bp-row"><div className="bp-event-icon"><Plug size={19}/></div><div><strong>{i.name}</strong><small>{i.description}</small></div></div><span className={'bp-status ' + i.status}>{statusLabel(i.status)}</span><button className="bp-soft" onClick={() => onConfigure(i)}>Details</button></div>)}
    {!integrations.length && <p className="bp-empty">No integrations available.</p>}
  </section>;
}

