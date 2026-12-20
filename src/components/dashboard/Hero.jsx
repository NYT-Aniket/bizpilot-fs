import { Building2, Inbox, Plus, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Hero({ session, metrics, active, pending, onApprovals, onTask, disabled }) {
  return (
    <section className="bp-hero">
      <div>
        <div className="bp-workspace"><Building2 size={17}/> {session.workspace.name}</div>
        <h1>Welcome back, {session.user.name.split(' ')[0]}.</h1>
        <p>Keep your business operations visible, organized, and moving.</p>
        <div className="bp-actions">
          <button className="bp-outline" onClick={onApprovals}><Inbox size={18}/> Review approvals <span>{pending}</span></button>
          <button className="bp-primary" onClick={onTask} disabled={disabled || !session.permissions.requestTask}><Plus size={18}/> Request a task</button>
        </div>
      </div>
      <div className="bp-stack">
        <div className="bp-glass">
          <div className="bp-glass-head"><span><Sparkles size={18}/> Operations this week</span></div>
          <div className="bp-big">{metrics.tasksCompleted}<span> tasks</span></div>
          <p>Handled automatically</p>
          <div className="bp-glass-foot">
            <span>{active} active workflows</span>
            <CheckCircle2 size={20}/>
          </div>
        </div>
      </div>
    </section>
  );
}

