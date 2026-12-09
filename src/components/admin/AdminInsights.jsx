'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowTrendUp,
  faChartLine,
  faDatabase,
  faEye,
  faFileLines,
  faHardDrive,
  faTriangleExclamation,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';
import { getKindLabel, getStorageLabel } from '@/lib/mediaMeta';
import { formatTimeDisplay } from '@/lib/time';
import { formatBytes, formatDelta, formatNumber } from './adminFormat';

const TONES = {
  slate: 'bg-slate-100 text-slate-600',
  teal: 'bg-teal-50 text-teal-600 ring-1 ring-teal-100',
  sky: 'bg-sky-50 text-sky-600 ring-1 ring-sky-100',
  violet: 'bg-violet-50 text-violet-600 ring-1 ring-violet-100',
  amber: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
};

function MetricCard({ icon, label, value, hint, tone = 'slate', onClick, highlight = false }) {
  const body = (
    <>
      <span className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-medium text-slate-500">{label}</span>
        <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${TONES[tone]}`}>
          <FontAwesomeIcon icon={icon} className="h-3.5 w-3.5" />
        </span>
      </span>
      <span className="mt-3 block truncate text-[28px] font-extrabold leading-none tracking-[-0.03em] text-slate-900 tabular-nums">{value}</span>
      <span className={`mt-2.5 block truncate text-xs ${highlight ? 'font-semibold text-teal-700' : 'text-slate-400'}`}>{hint}</span>
    </>
  );
  const className = 'group flex min-h-[132px] flex-col rounded-2xl border border-slate-200/70 bg-white p-5 text-left shadow-[var(--shadow-card)]';
  if (onClick) {
    return <button type="button" onClick={onClick} className={`${className} np-file-card w-full hover:border-teal-200`}>{body}</button>;
  }
  return <div className={className}>{body}</div>;
}

function SectionCard({ title, action, children, className = '' }) {
  return (
    <section className={`min-w-0 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[var(--shadow-card)] ${className}`}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold tracking-[-0.01em] text-slate-900">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function EmptyState({ children }) {
  return <div className="flex min-h-36 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center text-sm text-slate-500">{children}</div>;
}

function Trend({ items, range }) {
  const max = Math.max(...items.map((item) => Number(item.pv || 0)), 1);
  const labelEvery = range === '30d' ? 5 : 1;
  const total = items.reduce((sum, item) => sum + Number(item.pv || 0), 0);
  if (!total) return <EmptyState>该时间范围内暂无受管访问记录。</EmptyState>;
  const peak = items.reduce((best, item) => (Number(item.pv || 0) > Number(best.pv || 0) ? item : best), items[0]);

  return (
    <div>
      <div className="mb-4 flex items-baseline gap-3">
        <span className="text-2xl font-extrabold tracking-[-0.02em] tabular-nums text-slate-900">{formatNumber(total)}</span>
        <span className="text-xs text-slate-400">次访问 · 峰值 {peak.day.slice(5)}（{formatNumber(peak.pv)}）</span>
      </div>
      <div className="relative">
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden="true">
          {[0, 1, 2, 3].map((line) => <span key={line} className="border-t border-dashed border-slate-100" />)}
        </div>
        <div className="relative flex h-44 items-end gap-[3px]" role="img" aria-label={`最近 ${range === '7d' ? '7' : '30'} 天共 ${total} 次访问的趋势图`}>
          {items.map((item) => {
            const pv = Number(item.pv || 0);
            const height = Math.max((pv / max) * 100, pv ? 4 : 0);
            return (
              <div key={item.day} className="group relative flex h-full min-w-0 flex-1 items-end" title={`${item.day}：${pv} PV`}>
                <div className="w-full rounded-t-md bg-gradient-to-t from-teal-600 to-teal-400 opacity-85 transition-opacity group-hover:opacity-100" style={{ height: `${height}%` }} />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2 py-1 text-[11px] font-semibold text-white shadow-lg group-hover:block">
                  {item.day.slice(5)} · {formatNumber(pv)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-2 flex gap-[3px] overflow-hidden text-[11px] tabular-nums text-slate-400" aria-hidden="true">
        {items.map((item, index) => (
          <span key={item.day} className={`flex min-w-0 flex-1 justify-center whitespace-nowrap ${index % labelEvery === 0 || index === items.length - 1 ? '' : 'invisible'}`}>
            {item.day.slice(5)}
          </span>
        ))}
      </div>
    </div>
  );
}

const BAR_COLORS = ['bg-teal-500', 'bg-cyan-500', 'bg-sky-500', 'bg-violet-400', 'bg-amber-400', 'bg-slate-400'];

function Distribution({ items, label }) {
  const sum = items.reduce((acc, item) => acc + Number(item.count || 0), 0) || 1;
  if (!items.length) return <EmptyState>暂无{label}数据。</EmptyState>;
  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
        {items.map((item, index) => (
          <span key={item.name} className={`${BAR_COLORS[index % BAR_COLORS.length]} h-full first:rounded-l-full last:rounded-r-full`} style={{ width: `${(Number(item.count || 0) / sum) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-5 space-y-3">
        {items.map((item, index) => (
          <li key={item.name} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2.5">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-[4px] ${BAR_COLORS[index % BAR_COLORS.length]}`} />
              <span className="truncate font-medium text-slate-700">{label === '文件类型' ? getKindLabel(item.name) : getStorageLabel(item.name)}</span>
            </span>
            <span className="shrink-0 text-xs tabular-nums text-slate-500">
              <strong className="font-semibold text-slate-800">{formatNumber(item.count)}</strong>
              <span className="ml-1.5 text-slate-400">{Math.round((Number(item.count || 0) / sum) * 100)}%{Number(item.bytes || 0) ? ` · ${formatBytes(item.bytes)}` : ''}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AdminInsights({
  data,
  error,
  loading,
  range,
  onRangeChange,
  onBrowse,
  onOpenResource,
  onBackfill,
  backfilling,
}) {
  const metrics = data?.metrics;
  const metadata = data?.metadata;
  const attention = data?.attention;
  const coverage = metrics?.totalFiles ? Math.round((metrics.sizeCoveredFiles / metrics.totalFiles) * 100) : 0;
  const attentionItems = [
    { key: 'missing', label: '待补全文件大小', count: attention?.missingSize || 0, action: () => onBrowse({ metadata: 'missing_size', sort: 'size' }) },
    { key: 'unclassified', label: '类型待归类', count: attention?.unclassified || 0, action: () => onBrowse({ metadata: 'unclassified' }) },
    { key: 'failed', label: '采集失败待重试', count: attention?.metadataFailed || 0, action: () => onBrowse({ metadata: 'failed' }) },
    { key: 'inactive', label: '近期未访问', count: attention?.inactive || 0, action: () => onBrowse({ sort: 'inactive' }) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">Overview</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.025em] text-slate-900">文件资产概览</h1>
          <p className="mt-1 text-sm text-slate-500">先看规模与变化，再决定要管理哪一批资源。</p>
        </div>
        <div className="inline-flex self-start rounded-xl bg-slate-200/60 p-1 sm:self-auto" role="group" aria-label="访问统计时间范围">
          {['7d', '30d'].map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={range === option}
              onClick={() => onRangeChange(option)}
              className={`h-8 rounded-lg px-3.5 text-[13px] font-semibold ${range === option ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              近 {option === '7d' ? '7' : '30'} 天
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="status">
          概览暂时无法加载。请稍后重试；资源管理和访问日志仍可正常使用。
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5" aria-live="polite">
        <MetricCard icon={faFileLines} label="受管文件" value={metrics ? formatNumber(metrics.totalFiles) : '—'} hint="按唯一资源 URL 统计" tone="teal" onClick={() => onBrowse({ sort: 'newest' })} />
        <MetricCard icon={faHardDrive} label="已采集容量" value={metrics ? formatBytes(metrics.sizeBytes) : '—'} hint={metrics ? `覆盖 ${metrics.sizeCoveredFiles} / ${metrics.totalFiles} 个文件` : '正在读取'} tone="sky" onClick={() => onBrowse({ metadata: 'missing_size', sort: 'size' })} />
        <MetricCard icon={faEye} label={`PV · ${range === '7d' ? '7' : '30'} 天`} value={metrics ? formatNumber(metrics.pv) : '—'} hint={metrics ? formatDelta(metrics.pvDelta) : '正在读取'} tone="violet" highlight={Number(metrics?.pvDelta) > 0} onClick={() => onBrowse({ sort: 'views' })} />
        <MetricCard icon={faUsers} label="独立访问 IP" value={metrics ? formatNumber(metrics.uniqueIps) : '—'} hint="仅作为访问广度，不等同用户数" tone="amber" onClick={() => onBrowse({ sort: 'accessed' })} />
        <MetricCard icon={faArrowTrendUp} label="活跃文件" value={metrics ? formatNumber(metrics.activeFiles) : '—'} hint="该范围内至少被访问一次" tone="teal" onClick={() => onBrowse({ sort: 'accessed' })} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.9fr)]">
        <SectionCard title="访问趋势" action={<span className="text-xs text-slate-500">按上海时区聚合</span>}>
          {data ? <Trend items={data.trend || []} range={range} /> : <EmptyState>正在读取访问趋势…</EmptyState>}
        </SectionCard>

        <SectionCard
          title="数据覆盖"
          action={<FontAwesomeIcon icon={faDatabase} className="h-4 w-4 text-slate-400" aria-hidden="true" />}
        >
          {metadata ? (
            <div className="space-y-4">
              <div>
                <div className="mb-2 flex justify-between gap-3 text-sm">
                  <span className="font-medium text-slate-800">大小信息已采集</span>
                  <span className="text-lg font-extrabold tabular-nums text-slate-900">{coverage}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-400" style={{ width: `${coverage}%` }} />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">已覆盖 {metadata.sizeCoveredFiles} / {metadata.totalFiles} 个文件；未知大小不会计为 0 B。</p>
              </div>
              {metadata.r2Pending ? (
                <button type="button" onClick={onBackfill} disabled={backfilling} className="min-h-10 w-full rounded-xl bg-teal-600 px-3 text-sm font-semibold text-white shadow-[var(--shadow-brand)] hover:bg-teal-700 disabled:cursor-wait disabled:opacity-60">
                  {backfilling ? '正在补全一批 R2 文件…' : `补全 ${metadata.r2Pending} 个 R2 文件元数据`}
                </button>
              ) : <p className="rounded-xl bg-teal-50 px-3 py-2.5 text-sm leading-5 text-teal-800">R2 历史文件已补全；TG 文件大小暂以“未采集”诚实呈现。</p>}
            </div>
          ) : <EmptyState>正在读取数据覆盖情况…</EmptyState>}
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1.15fr)_minmax(300px,0.85fr)]">
        <SectionCard title="文件类型构成">
          {data ? <Distribution items={data.kinds || []} label="文件类型" /> : <EmptyState>正在读取类型分布…</EmptyState>}
        </SectionCard>
        <SectionCard title="存储位置构成">
          {data ? <Distribution items={data.storage || []} label="存储位置" /> : <EmptyState>正在读取存储分布…</EmptyState>}
        </SectionCard>
        <SectionCard title="需要关注" action={<FontAwesomeIcon icon={faTriangleExclamation} className="h-4 w-4 text-amber-600" aria-hidden="true" />}>
          {data ? (
            <div className="-mx-2 space-y-0.5">
              {attentionItems.map((item) => (
                <button key={item.key} type="button" onClick={item.action} className="group flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-2 py-2 text-left text-sm hover:bg-slate-50">
                  <span className="font-medium text-slate-600 group-hover:text-slate-900">{item.label}</span>
                  <span className={`min-w-8 rounded-full px-2 py-0.5 text-center text-xs font-bold tabular-nums ${item.count ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-100' : 'bg-slate-100 text-slate-400'}`}>{formatNumber(item.count)}</span>
                </button>
              ))}
            </div>
          ) : <EmptyState>正在检查待关注资源…</EmptyState>}
        </SectionCard>
      </div>

      <SectionCard title="热门资源" action={<button type="button" onClick={() => onBrowse({ sort: 'views' })} className="rounded-lg px-2 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50">查看全部</button>}>
        {data?.hot?.length ? (
          <div className="-mx-2 space-y-0.5">
            {data.hot.map((item, index) => (
              <button key={item.url} type="button" onClick={() => onOpenResource(item.url)} className="flex min-h-14 w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-slate-50">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${index < 3 ? 'bg-teal-50 text-teal-700' : 'bg-slate-100 text-slate-400'}`}>{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-slate-800">{item.url}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">最近访问：{formatTimeDisplay(item.last_accessed_at) || '—'}</span>
                </span>
                <span className="text-right">
                  <span className="block text-sm font-semibold tabular-nums text-slate-900">{formatNumber(item.pv)} PV</span>
                  <span className="text-xs text-slate-500">点击查看详情</span>
                </span>
              </button>
            ))}
          </div>
        ) : <EmptyState>该时间范围内暂无热门资源。</EmptyState>}
      </SectionCard>
    </div>
  );
}
