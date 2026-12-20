import { useState } from 'react';
import { Layers3, Bell, Menu, X, LayoutDashboard, Activity, ShieldCheck, Workflow, Plug } from 'lucide-react';
import LiquidNavbar from '../flourish/liquid-glass-navbar';

export default function Header({ tab, onNavigate, name, pending, onNotifications }) {
  const [open, setOpen] = useState(false);
  const tabs = ['Overview','Activity','Approvals','Workflows','Integrations'];
  const items = [
    { label:'Overview', icon:<LayoutDashboard size={18}/>, fx:'glow' },
    { label:'Activity', icon:<Activity size={18}/>, fx:'wave' },
    { label:'Approvals', icon:<span className="bp-liquid-icon"><ShieldCheck size={18}/>{pending > 0 && <i>{pending}</i>}</span>, fx:'drop' },
    { label:'Workflows', icon:<Workflow size={18}/>, fx:'spin' },
    { label:'Integrations', icon:<Plug size={18}/>, fx:'pop' },
  ];
  const initials = name.split(' ').map(x => x[0]).slice(0,2).join('');
  return (
    <header className="bp-header">
      <button className="bp-brand" onClick={() => onNavigate('Overview')}><Layers3 size={27}/> bizpilot<span>.</span></button>
      <div className={open ? 'bp-liquid-wrap open' : 'bp-liquid-wrap'}>
        <LiquidNavbar items={items} active={Math.max(0,tabs.indexOf(tab))} tone="dark" className="bp-liquid-nav" onChange={index => { onNavigate(tabs[index]); setOpen(false); }}/>
      </div>
      <div className="bp-header-actions">
        <button className="bp-circle" aria-label="Notifications" onClick={onNotifications}><Bell size={19}/>{pending > 0 && <i/>}</button>
        <button className="bp-avatar" title={'Profile: ' + name} aria-label={'Open profile for ' + name} onClick={() => window.location.assign('/profile')}>{initials}</button>
        <button className="bp-circle bp-mobile-menu" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
      </div>
    </header>
  );
}

