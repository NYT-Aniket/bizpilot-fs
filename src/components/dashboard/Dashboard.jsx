'use client';
import { useEffect, useRef, useState } from 'react';
import { Sparkles, RefreshCw, Building2 } from 'lucide-react';
import Header from './Header';
import Hero from './Hero';
import RecoveryChart from './RecoveryChart';
import ActivityTable from './ActivityTable';
import Approvals from './Approvals';
import Workflows from './Workflows';
import Integrations from './Integrations';
import Dialogs from './Dialogs';
import ParticleRays from './ParticleRays';
import { MetricCard,getMetricCards } from './MetricCards';
import { useDashboard } from '../../hooks/useDashboard';
import { decideApproval, requestTask, setWorkflowActive } from '../../lib/api/dashboard';
import { exportActivity } from '../../lib/format';

const OVERVIEW_ORDER = ['hero','recovery','metric-time','metric-tasks','metric-exceptions','metric-invoices','activity','approvals','workflows','insight'];
const OVERVIEW_STORAGE_KEY = 'bizpilot-dashboard-overview-order';

const normalizeOverviewOrder = order => {
  if (!Array.isArray(order)) return OVERVIEW_ORDER;
  const known = OVERVIEW_ORDER.filter(id => order.includes(id));
  return [...known, ...OVERVIEW_ORDER.filter(id => !known.includes(id))];
};

export default function Dashboard() {
  const [tab,setTab] = useState('Overview');
  const [period,setPeriod] = useState('week');
  const [dialog,setDialog] = useState(null);
  const [message,setMessage] = useState('');
  const [actionError,setActionError] = useState('');
  const [overviewOrder,setOverviewOrder] = useState(OVERVIEW_ORDER);
  const [layoutReady,setLayoutReady] = useState(false);
  const [drag,setDrag] = useState(null);
  const dragRef = useRef(null);
  const { session,data,loading,error,busy,refresh,mutate } = useDashboard(period);
  const disabled = busy || loading;
  const pending = data?.approvals.filter(a => a.status === 'pending').length || 0;
  const navigate = name => { setTab(name); setMessage(''); };
  const openDialog = (type,item) => { setActionError(''); setDialog({ type,item,key:crypto.randomUUID() }); };
  const closeDialog = () => { if(!busy) { setDialog(null); setActionError(''); } };
  const doAction = async (action,success) => {
    setActionError(''); setMessage('');
    try {
      if(await mutate(action)) { setDialog(null); setMessage(success); }
    } catch(err) { setActionError(err.message); }
  };
  const review = item => openDialog('approval',item);
  const task = () => openDialog('task');
  const download = () => exportActivity(data.activity);
  const approvalProps = data && { approvals:data.approvals, onReview:review, onViewAll:() => navigate('Approvals'), canApprove:session.permissions.approve, busy:disabled };
  const workflowProps = data && { workflows:data.workflows, permissions:session.permissions, busy:disabled, onRequest:task, onToggle:w => doAction(() => setWorkflowActive(session,w.id,!w.active,crypto.randomUUID()),'Workflow updated.') };

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(OVERVIEW_STORAGE_KEY));
      setOverviewOrder(normalizeOverviewOrder(saved));
    } catch {
      setOverviewOrder(OVERVIEW_ORDER);
    }
    setLayoutReady(true);
  }, []);

  useEffect(() => {
    if (!layoutReady) return;
    window.localStorage.setItem(OVERVIEW_STORAGE_KEY, JSON.stringify(overviewOrder));
  }, [layoutReady,overviewOrder]);

  const resetLayout = () => setOverviewOrder([...OVERVIEW_ORDER]);

  const startCardDrag = (event,id) => {
    if (event.button !== 0) return;
    const target = event.target;
    if (target instanceof Element && target.closest('[data-no-drag], .bp-dropdown')) return;
    const interactive = target.closest?.('button,a,input,select,textarea,[role="button"],[role="listbox"],[role="option"],[data-no-drag],.bp-dropdown');
    if (interactive) return;
    dragRef.current = { id,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,active:false };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch {}
  };

  const moveCardDrag = event => {
    const current = dragRef.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.active && Math.hypot(dx,dy) < 6) return;
    current.active = true;
    event.preventDefault();
    setDrag({ id:current.id,dx,dy });
  };

  const endCardDrag = event => {
    const current = dragRef.current;
    if (!current || current.pointerId !== event.pointerId) return;
    if (current.active) {
      const hit = document.elementsFromPoint(event.clientX,event.clientY)
        .map(element => element.closest('[data-dashboard-card]'))
        .find(element => element && element.dataset.dashboardCard !== current.id);
      if (hit) {
        const targetId = hit.dataset.dashboardCard;
        setOverviewOrder(previous => {
          const from = previous.indexOf(current.id);
          const target = previous.indexOf(targetId);
          if (from < 0 || target < 0 || from === target) return previous;
          const next = [...previous];
          next.splice(from,1);
          next.splice(target,0,current.id);
          return next;
        });
      }
    }
    dragRef.current = null;
    setDrag(null);
  };

  const cardProps = id => ({
    'data-dashboard-card':id,
    onPointerDown:event => startCardDrag(event,id),
    onPointerMove:moveCardDrag,
    onPointerUp:endCardDrag,
    onPointerCancel:endCardDrag,
  });

  const dragStyle = id => drag?.id === id ? {
    transform:`translate3d(${drag.dx}px,${drag.dy}px,0) rotate(.35deg)`,
    zIndex:30,
  } : undefined;

  const overviewSections = data && session ? {
    hero:<div key="hero" className="bp-dashboard-card bp-dashboard-hero" style={dragStyle('hero')} {...cardProps('hero')}><Hero session={session} metrics={data.metrics} active={data.workflows.filter(w => w.active).length} pending={pending} onApprovals={() => navigate('Approvals')} onTask={task} disabled={disabled}/></div>,
    recovery:<div key="recovery" className="bp-dashboard-card" style={dragStyle('recovery')} {...cardProps('recovery')}><RecoveryChart recovery={data.recovery} period={period} setPeriod={setPeriod} onExport={download} disabled={disabled}/></div>,
    ...Object.fromEntries(getMetricCards(data.metrics).map(metric => [
      metric.id,
      <div key={metric.id} className="bp-dashboard-card bp-dashboard-metric" style={dragStyle(metric.id)} {...cardProps(metric.id)}><MetricCard metric={metric}/></div>
    ])),
    activity:<div key="activity" className="bp-dashboard-card" style={dragStyle('activity')} {...cardProps('activity')}><ActivityTable activity={data.activity} onViewAll={() => navigate('Activity')}/></div>,
    approvals:<div key="approvals" className="bp-dashboard-card" style={dragStyle('approvals')} {...cardProps('approvals')}><Approvals {...approvalProps}/></div>,
    workflows:<div key="workflows" className="bp-dashboard-card" style={dragStyle('workflows')} {...cardProps('workflows')}><Workflows {...workflowProps}/></div>,
    insight:<div key="insight" className="bp-dashboard-card" style={dragStyle('insight')} {...cardProps('insight')}><section className="bp-card bp-insight"><div className="bp-event-icon pending"><Sparkles size={22}/></div><h2>Your next action</h2><p>{pending ? 'Review '+pending+' pending decisions to keep operations moving.' : 'All decisions are up to date.'}</p><button className="bp-dark" onClick={() => navigate('Approvals')}>Review decisions</button></section></div>,
  } : {};
  return (
    <main className="bp">
      <div className="bp-background" aria-hidden="true">
        <ParticleRays
          color="#7c3aed"
          particleColor="#ff9270"
          angle={0}
          spread={1}
          particleCount={16500}
          sparkle={1}
          rippleStrength={1}
          intro
        />
      </div>
      <div className="bp-shell">
        <Header tab={tab} onNavigate={navigate} name={session?.user.name || 'BizPilot'} pending={pending} onNotifications={() => navigate('Approvals')}/>
        {loading && !data && <section className="bp-card bp-state" role="status">Loading business operations…</section>}
        {error && <section className="bp-card bp-state" role="alert"><h2>Could not load your workspace</h2><p>{error}</p>{error.toLowerCase().includes('sign in') || error.toLowerCase().includes('session') ? <a className="bp-dark" href="/login">Go to sign in</a> : <button className="bp-dark" onClick={refresh}><RefreshCw size={17}/> Try again</button>}</section>}
        {data && session && <>
          {tab === 'Overview' ? <>
            <div className="bp-layout-toolbar">
              <span>Drag any card to rearrange</span>
              <button type="button" className="bp-link" onClick={resetLayout} aria-label="Reset dashboard card positions"><RefreshCw size={15}/> Reset layout</button>
            </div>
            <div className="bp-dashboard-layout">
              {overviewOrder.map(id => overviewSections[id])}
            </div>
          </> : <>
            <section className="bp-subhero"><div className="bp-workspace"><Building2 size={17}/>{session.workspace.name}</div><h1>{tab}</h1></section>
            {tab === 'Activity' && <ActivityTable full activity={data.activity} onExport={download}/>}
            {tab === 'Approvals' && <Approvals full {...approvalProps}/>}
            {tab === 'Workflows' && <Workflows {...workflowProps}/>}
            {tab === 'Integrations' && <Integrations integrations={data.integrations} onConfigure={i => openDialog('integration',i)}/>}
          </>}
          {loading && <p className="bp-sync" role="status">Refreshing data…</p>}
        </>}
        {message && <div className="bp-toast" role="status">{message}<button aria-label="Dismiss" onClick={() => setMessage('')}>×</button></div>}
        {actionError && !dialog && <div className="bp-toast error" role="alert">{actionError}<button aria-label="Dismiss" onClick={() => setActionError('')}>×</button></div>}
        {dialog && session && <Dialogs key={dialog.key} dialog={dialog} close={closeDialog} busy={busy} error={actionError}
          onDecision={(item,decision) => doAction(() => decideApproval(session,item,decision,dialog.key + ':' + decision),'Decision recorded.')}
          onTask={description => doAction(() => requestTask(session,description,dialog.key),'Task request submitted.')}/>}
        <footer className="bp-footer"><span>bizpilot. · Operations workspace</span><span>Secure workspace</span></footer>
      </div>
    </main>
  );
}

