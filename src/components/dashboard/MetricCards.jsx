import { Clock, CheckCircle2, AlertCircle, FileText } from 'lucide-react';

const metricCards = metrics => [
  { id:'metric-time', title:'Time saved', value:(metrics.minutesSaved / 60).toFixed(1), unit:'hrs', caption:'Manual work avoided', Icon:Clock },
  { id:'metric-tasks', title:'Tasks completed', value:metrics.tasksCompleted, caption:'Completed by automations', Icon:CheckCircle2 },
  { id:'metric-exceptions', title:'Exceptions found', value:metrics.exceptionsFound, caption:'Issues detected this week', Icon:AlertCircle },
  { id:'metric-invoices', title:'Invoices processed', value:metrics.invoicesProcessed, caption:metrics.invoiceMatchPercent + '% matched successfully', Icon:FileText },
];

export function MetricCard({ metric }) {
  const { title,value,unit,caption,Icon } = metric;
  return (
    <section className="bp-card bp-metric">
      <div className="bp-metric-head"><span>{title}</span><Icon size={20}/></div>
      <div className="bp-metric-number">{value} <small>{unit}</small></div>
      {title === 'Time saved' && <div className="bp-trend">↗ +3.2 hrs vs last week</div>}
      <p>{caption}</p>
    </section>
  );
}

export function getMetricCards(metrics) {
  return metricCards(metrics);
}

export default function MetricCards({ metrics }) {
  return <div className="bp-metric-grid">{metricCards(metrics).map(metric => <MetricCard key={metric.id} metric={metric}/>)}</div>;
}

