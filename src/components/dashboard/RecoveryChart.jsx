import { useState } from 'react';
import { Download, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { money } from '../../lib/format.js';
import Dropdown from './Dropdown';

export default function RecoveryChart({ recovery, period, setPeriod, onExport, disabled }) {
  const [hovered, setHovered] = useState(null);
  const maxMinor = Math.max(100, ...recovery.points.map(p => p.amountMinor));
  const maxRupees = maxMinor / 100;
  const candidates = [60000, 120000, 200000, 300000, 600000, 1000000];
  const axisMaxRupees = candidates.find(candidate => candidate >= maxRupees) || Math.ceil(maxRupees / 1000000) * 1000000;
  const axisMax = axisMaxRupees * 100;
  const axisTicks = [1, .75, .5, .25, 0];
  const axisLabel = rupees => rupees >= 1000000
    ? '₹' + (rupees / 100000).toFixed(rupees % 100000 ? 1 : 0) + 'L'
    : '₹' + (rupees / 1000).toFixed(rupees % 1000 ? 1 : 0) + 'k';
  const selected = Math.min(hovered ?? 0, recovery.points.length - 1);
  const ChangeIcon = recovery.changePercent >= 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <section className="bp-card bp-chart-card">
      <div className="bp-card-head">
        <div><h2>Revenue recovered</h2><p>Outstanding payments collected</p></div>
        <div className="bp-inline">
          <Dropdown label="Recovery period" value={period} disabled={disabled} onChange={value => { setHovered(null); setPeriod(value); }} options={[
            { value: 'week', label: 'This week' }, { value: 'month', label: 'This month' }, { value: 'last30', label: 'Last 30 days' },
          ]} />
          <button className="bp-icon-btn" onClick={onExport} aria-label="Export activity CSV"><Download size={17}/></button>
        </div>
      </div>
      <div className="bp-revenue">{money(recovery.totalMinor, recovery.currency)} <span className={recovery.changePercent >= 0 ? 'bp-delta' : 'bp-delta negative'}><ChangeIcon size={14}/>{Math.abs(recovery.changePercent)}%</span></div>
      <div className="bp-chart">
        <div className="bp-y-axis">{axisTicks.map((value,i) => <span key={i}>{axisLabel(axisMaxRupees * value)}</span>)}</div>
        <div className="bp-plot">
          <div className="bp-gridlines">{axisTicks.map((_,i) => <i key={i}/>)}</div>
          <div className="bp-bars">
            {recovery.points.map((point,i) => (
              <div key={point.label} className="bp-bar-group">
                <button className={'bp-bar ' + (selected === i ? 'active' : '')} style={{height: (point.amountMinor / axisMax * 100) + '%'}} onMouseEnter={() => setHovered(i)} onFocus={() => setHovered(i)} onClick={() => setHovered(i)} aria-label={point.label + ': ' + money(point.amountMinor,recovery.currency)}>
                  {selected === i && <span className="bp-tooltip">{money(point.amountMinor,recovery.currency)}</span>}
                </button>
                <span className="bp-x-label">{point.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="bp-chart-foot"><span><i/> Recovered payments</span><span>Selected period</span></div>
    </section>
  );
}

