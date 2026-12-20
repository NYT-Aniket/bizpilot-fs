import { useEffect, useRef, useState } from 'react';
import { X, ShieldCheck, Sparkles } from 'lucide-react';
import { money } from '../../lib/format.js';

// Native dialog provides focus trapping, Escape and an accessible modal without a UI library.
export default function Dialogs({ dialog, close, busy, error, onDecision, onTask }) {
  const ref = useRef(null);
  const [description,setDescription] = useState('');
  useEffect(() => { ref.current?.showModal(); return () => ref.current?.close(); }, []);
  const item=dialog.item;
  return <dialog ref={ref} className="bp-dialog" aria-labelledby="bp-dialog-title" onCancel={e => { e.preventDefault(); if(!busy) close(); }}>
    <button className="bp-close" aria-label="Close dialog" disabled={busy} onClick={close}><X size={20}/></button>
    {dialog.type === 'approval' && <>
      <div className="bp-event-icon pending"><ShieldCheck size={22}/></div><h2 id="bp-dialog-title">{item.title}</h2><p>{item.detail}</p>
      <div className="bp-amount"><span>Amount</span><strong>{money(item.amountMinor)}</strong></div>
      <p>Your decision will be recorded. Any external action is handled by the authorized backend workflow.</p>
      <div className="bp-dialog-actions"><button className="bp-soft" disabled={busy} onClick={() => onDecision(item,'declined')}>Decline</button><button className="bp-dark" disabled={busy} onClick={() => onDecision(item,'approved')}>{busy ? 'Saving…' : 'Approve'}</button></div>
    </>}
    {dialog.type === 'task' && <>
      <div className="bp-event-icon pending"><Sparkles size={22}/></div><h2 id="bp-dialog-title">Request a task</h2><p>Describe what you need BizPilot to handle.</p>
      <form onSubmit={e => { e.preventDefault(); onTask(description.trim()); }}><label htmlFor="bp-task">Task description</label><textarea id="bp-task" autoFocus required minLength={3} maxLength={500} rows={5} value={description} onChange={e => setDescription(e.target.value)} placeholder="Follow up on overdue invoices from last week…"/><button className="bp-dark bp-full" disabled={busy || description.trim().length < 3}>{busy ? 'Submitting…' : 'Submit request'}</button></form>
    </>}
    {dialog.type === 'integration' && <><h2 id="bp-dialog-title">{item.name}</h2><p>{item.description}</p><p>Connection status: {item.status.replaceAll('_',' ')}. Secure authorization and credential storage must be implemented on the backend; this starter does not connect real accounts.</p><button className="bp-dark bp-full" onClick={close}>Close</button></>}
    {error && <p className="bp-error" role="alert">{error}</p>}
  </dialog>;
}

