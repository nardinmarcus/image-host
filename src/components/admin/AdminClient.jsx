'use client';

import { signOut } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ToastContainer, toast } from 'react-toastify';
import AdminTable from '@/components/AdminTable';
import AdminApiKeys from '@/components/AdminApiKeys';
import AdminInsights from '@/components/admin/AdminInsights';
import AdminResourceDrawer from '@/components/admin/AdminResourceDrawer';
import BrandMark from '@/components/BrandMark';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faChartPie,
  faChevronLeft,
  faChevronRight,
  faCircleNotch,
  faClockRotateLeft,
  faCode,
  faGrip,
  faList,
  faMagnifyingGlass,
  faPhotoFilm,
  faRightFromBracket,
} from '@fortawesome/free-solid-svg-icons';

const NAV = [
  { id: 'stats', label: '概览', icon: faChartPie },
  { id: 'list', label: '资源', icon: faPhotoFilm },
  { id: 'log', label: '访问日志', icon: faClockRotateLeft },
  { id: 'apikeys', label: 'API', icon: faCode },
];

const STORAGE_CHIPS = [
  { id: '', label: '全部来源' },
  { id: 'r2', label: 'R2' },
  { id: 'tg', label: 'TG' },
  { id: 'file', label: 'TG旧' },
];

const KIND_CHIPS = [
  { id: '', label: '全部类型' },
  { id: 'image', label: '图片' },
  { id: 'video', label: '视频' },
  { id: 'audio', label: '音频' },
  { id: 'doc', label: '文档' },
];

const BLOCK_CHIPS = [
  { id: '', label: '全部状态' },
  { id: 'no', label: '正常' },
  { id: 'yes', label: '拉黑' },
];

const METADATA_CHIPS = [
  { id: '', label: '全部数据状态' },
  { id: 'missing_size', label: '待补全大小' },
  { id: 'unclassified', label: '类型待归类' },
  { id: 'failed', label: '采集失败' },
];

const SORT_OPTIONS = [
  { id: 'newest', label: '最近上传' },
  { id: 'views', label: '最多访问' },
  { id: 'accessed', label: '最近访问' },
  { id: 'size', label: '最大文件' },
  { id: 'inactive', label: '最久未访问' },
];

function toUrlParams(searchParams = {}) {
  const params = new URLSearchParams();
  Object.entries(searchParams || {}).forEach(([key, value]) => {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === 'string') params.set(key, first);
  });
  return params;
}

/** 服务端与浏览器都从同一份 searchParams 推导首帧状态，避免 hydration 不一致。 */
function readInitialState(searchParams) {
  const defaults = {
    view: 'stats',
    layout: 'table',
    query: '',
    storage: '',
    kind: '',
    blocked: '',
    metadata: '',
    sort: 'newest',
    page: 1,
    range: '30d',
    resource: '',
  };
  const params = toUrlParams(searchParams);
  const allowedView = NAV.some((item) => item.id === params.get('view')) ? params.get('view') : defaults.view;
  const allowedLayout = ['table', 'grid'].includes(params.get('layout')) ? params.get('layout') : defaults.layout;
  const allowedRange = ['7d', '30d'].includes(params.get('range')) ? params.get('range') : defaults.range;
  const allowedSort = SORT_OPTIONS.some((item) => item.id === params.get('sort')) ? params.get('sort') : defaults.sort;
  const page = Math.max(1, Number.parseInt(params.get('page') || '1', 10) || 1);
  return {
    ...defaults,
    view: allowedView,
    layout: allowedLayout,
    query: params.get('q') || '',
    storage: STORAGE_CHIPS.some((item) => item.id === params.get('storage')) ? params.get('storage') || '' : '',
    kind: KIND_CHIPS.some((item) => item.id === params.get('kind')) ? params.get('kind') || '' : '',
    blocked: BLOCK_CHIPS.some((item) => item.id === params.get('blocked')) ? params.get('blocked') || '' : '',
    metadata: METADATA_CHIPS.some((item) => item.id === params.get('metadata')) ? params.get('metadata') || '' : '',
    sort: allowedSort,
    page,
    range: allowedRange,
    resource: params.get('resource') || '',
  };
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-8 whitespace-nowrap rounded-lg px-3 py-1 text-[13px] font-medium ${active ? 'bg-teal-50 font-semibold text-teal-800 ring-1 ring-teal-200' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
    >
      {children}
    </button>
  );
}

function FilterRow({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <span className="w-10 shrink-0 text-xs font-semibold text-slate-400">{label}</span>
      <div className="flex flex-wrap gap-1">{children}</div>
    </div>
  );
}

const VIEW_COPY = {
  list: { eyebrow: 'Resources', title: '资源中心', description: '筛选、预览与管理全部托管文件，点击任意资源查看详情。' },
  log: { eyebrow: 'Access log', title: '访问日志', description: '按来源与类型检索最近的访问记录。' },
};

export default function AdminClient({ searchParams }) {
  const [initial] = useState(() => readInitialState(searchParams));
  const [listData, setListData] = useState([]);
  const [resultTotal, setResultTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(initial.page);
  const [inputPage, setInputPage] = useState(String(initial.page));
  const [view, setView] = useState(initial.view);
  const [layout, setLayout] = useState(initial.layout);
  const [searchInput, setSearchInput] = useState(initial.query);
  const [query, setQuery] = useState(initial.query);
  const [storage, setStorage] = useState(initial.storage);
  const [kind, setKind] = useState(initial.kind);
  const [blocked, setBlocked] = useState(initial.blocked);
  const [metadata, setMetadata] = useState(initial.metadata);
  const [sort, setSort] = useState(initial.sort);
  const [range, setRange] = useState(initial.range);
  const [statsData, setStatsData] = useState(null);
  const [statsError, setStatsError] = useState('');
  const [statsLoading, setStatsLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [backfilling, setBackfilling] = useState(false);
  const [selectedResource, setSelectedResource] = useState(initial.resource);
  const [refreshKey, setRefreshKey] = useState(0);

  const totalPages = Math.max(1, Math.ceil(resultTotal / 12));
  const resetPage = useCallback(() => {
    setCurrentPage(1);
    setInputPage('1');
  }, []);

  const loadList = useCallback(async (page) => {
    if (view !== 'list' && view !== 'log') return;
    setListLoading(true);
    try {
      const response = await fetch(`/api/admin/${view}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          page: page - 1,
          query,
          storage: storage || undefined,
          kind: kind || undefined,
          blocked: blocked || undefined,
          metadata: view === 'list' ? metadata || undefined : undefined,
          sort: view === 'list' ? sort : undefined,
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload?.success) throw new Error(payload?.message || '获取资源失败');
      setListData(payload.data || []);
      setResultTotal(payload.total || 0);
    } catch (error) {
      toast.error(error.message || '获取资源失败');
      setListData([]);
      setResultTotal(0);
    } finally {
      setListLoading(false);
    }
  }, [blocked, kind, metadata, query, sort, storage, view]);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError('');
    try {
      const response = await fetch(`/api/admin/stats?range=${range}`);
      const payload = await response.json();
      if (!response.ok || !payload?.success) throw new Error(payload?.message || '获取概览失败');
      setStatsData(payload.data);
    } catch (error) {
      setStatsError(error.message || '获取概览失败');
    } finally {
      setStatsLoading(false);
    }
  }, [range]);

  useEffect(() => {
    if (view === 'list' || view === 'log') loadList(currentPage);
  }, [currentPage, loadList, refreshKey, view]);

  useEffect(() => {
    if (view === 'stats') fetchStats();
  }, [fetchStats, view]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
      setInputPage(String(totalPages));
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('view', view);
    if (view === 'stats') params.set('range', range);
    if (view === 'list' || view === 'log') {
      if (query) params.set('q', query);
      if (storage) params.set('storage', storage);
      if (kind) params.set('kind', kind);
      if (blocked) params.set('blocked', blocked);
      params.set('page', String(currentPage));
      if (view === 'list') {
        params.set('layout', layout);
        params.set('sort', sort);
        if (metadata) params.set('metadata', metadata);
      }
    }
    if (selectedResource) params.set('resource', selectedResource);
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  }, [blocked, currentPage, kind, layout, metadata, query, range, selectedResource, sort, storage, view]);

  const setFilter = (setter, value) => {
    setter(value);
    resetPage();
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setQuery(searchInput.trim());
    resetPage();
  };

  const switchView = (nextView) => {
    setView(nextView);
    setSelectedResource('');
    resetPage();
  };

  const browseResources = (options = {}) => {
    setView('list');
    setSelectedResource('');
    setSearchInput(options.query || '');
    setQuery(options.query || '');
    setStorage(options.storage || '');
    setKind(options.kind || '');
    setBlocked(options.blocked || '');
    setMetadata(options.metadata || '');
    setSort(options.sort || 'newest');
    resetPage();
  };

  const handleBackfill = async () => {
    setBackfilling(true);
    try {
      const response = await fetch('/api/admin/metadata', { method: 'POST' });
      const payload = await response.json();
      if (!response.ok || !payload?.success) throw new Error(payload?.message || '补全失败');
      const { updated, remaining } = payload.data;
      toast.success(`已补全 ${updated} 个 R2 文件；剩余 ${remaining} 个`);
      fetchStats();
    } catch (error) {
      toast.error(error.message || '补全失败');
    } finally {
      setBackfilling(false);
    }
  };

  const handleDeleted = useCallback(() => {
    setSelectedResource('');
    setRefreshKey((key) => key + 1);
    fetchStats();
  }, [fetchStats]);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((page) => page + 1);
      setInputPage(String(currentPage + 1));
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((page) => page - 1);
      setInputPage(String(currentPage - 1));
    }
  };

  const handleJumpPage = () => {
    const page = Number.parseInt(inputPage, 10);
    if (Number.isInteger(page) && page >= 1 && page <= totalPages) setCurrentPage(page);
    else toast.error('请输入有效页码');
  };

  const sectionTitle = { stats: '概览', list: '资源', log: '访问日志', apikeys: 'API' }[view];
  const navButton = (item, compact = false) => {
    const active = view === item.id;
    if (compact) {
      return (
        <button key={item.id} type="button" onClick={() => switchView(item.id)} aria-current={active ? 'page' : undefined} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] font-semibold ${active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
          <FontAwesomeIcon icon={item.icon} className="h-3 w-3" />{item.label}
        </button>
      );
    }
    return (
      <button key={item.id} type="button" onClick={() => switchView(item.id)} aria-current={active ? 'page' : undefined} className={`relative flex h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm ${active ? 'bg-teal-50 font-semibold text-teal-900' : 'font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'}`}>
        {active ? <span className="absolute -left-3 top-2 h-6 w-1 rounded-r-full bg-teal-600" aria-hidden="true" /> : null}
        <FontAwesomeIcon icon={item.icon} className={`h-4 w-4 ${active ? 'text-teal-600' : 'text-slate-400'}`} />
        {item.label}
      </button>
    );
  };
  const copy = VIEW_COPY[view];

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-slate-50 text-slate-900">
      <aside className="hidden h-full w-60 shrink-0 flex-col border-r border-slate-200/70 bg-white md:flex">
        <Link href="/" className="flex h-16 items-center gap-2.5 px-5">
          <BrandMark size={32} />
          <span className="leading-tight">
            <span className="block text-[15px] font-extrabold tracking-[-0.02em] text-slate-900">Namoo Pix</span>
            <span className="block text-[11px] font-medium text-slate-400">管理控制台</span>
          </span>
        </Link>
        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="后台导航">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">工作区</p>
          {NAV.map((item) => navButton(item))}
        </nav>
        <div className="shrink-0 space-y-1 border-t border-slate-100 p-3">
          <Link href="/" className="flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900">
            <FontAwesomeIcon icon={faArrowLeft} className="h-3.5 w-3.5 text-slate-400" />返回前台
          </Link>
          <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600">
            <FontAwesomeIcon icon={faRightFromBracket} className="h-3.5 w-3.5 opacity-60" />登出
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="z-30 shrink-0 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="hidden items-center gap-2 text-sm md:flex">
              <span className="text-slate-400">控制台</span>
              <FontAwesomeIcon icon={faChevronRight} className="h-2.5 w-2.5 text-slate-300" />
              <span className="font-semibold text-slate-900">{sectionTitle}</span>
            </div>
            <Link href="/" className="flex items-center gap-2 md:hidden" aria-label="返回前台">
              <BrandMark size={30} />
              <span className="text-[15px] font-extrabold tracking-[-0.02em]">Namoo Pix</span>
            </Link>
            {(view === 'list' || view === 'log') ? (
              <form onSubmit={handleSearch} className="relative" role="search">
                <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input type="search" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="搜索路径，回车确认" aria-label="搜索路径" className="h-10 w-40 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm placeholder:text-slate-400 hover:border-slate-300 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/15 focus-visible:outline-none sm:w-72" />
              </form>
            ) : (
              <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className="inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-500 hover:bg-slate-100 md:hidden">
                <FontAwesomeIcon icon={faRightFromBracket} className="h-3.5 w-3.5" />登出
              </button>
            )}
          </div>
          <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 md:hidden" aria-label="后台导航">
            {NAV.map((item) => navButton(item, true))}
          </nav>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-7xl">
            {view === 'apikeys' ? <AdminApiKeys /> : null}
            {view === 'stats' ? <AdminInsights data={statsData} error={statsError} loading={statsLoading} range={range} onRangeChange={setRange} onBrowse={browseResources} onOpenResource={setSelectedResource} onBackfill={handleBackfill} backfilling={backfilling} /> : null}
            {view === 'list' || view === 'log' ? (
              <div className="space-y-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">{copy.eyebrow}</p>
                    <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.025em] text-slate-900">{copy.title}</h1>
                    <p className="mt-1 text-sm text-slate-500">{copy.description}</p>
                  </div>
                  {view === 'list' ? (
                    <div className="flex items-center gap-2">
                      <label className="relative">
                        <span className="sr-only">排序</span>
                        <select value={sort} onChange={(event) => setFilter(setSort, event.target.value)} className="h-10 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-sm font-medium text-slate-700 shadow-[var(--shadow-sm)] hover:border-slate-300 focus:border-teal-500 focus:outline-none focus:ring-4 focus:ring-teal-500/15">
                          {SORT_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                        </select>
                        <FontAwesomeIcon icon={faChevronRight} className="pointer-events-none absolute right-3 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-90 text-slate-400" />
                      </label>
                      <div className="inline-flex rounded-xl bg-slate-200/60 p-1" role="group" aria-label="展示方式">
                        <button type="button" aria-pressed={layout === 'table'} onClick={() => setLayout('table')} className={`flex h-8 w-9 items-center justify-center rounded-lg ${layout === 'table' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`} aria-label="列表视图"><FontAwesomeIcon icon={faList} className="h-3.5 w-3.5" /></button>
                        <button type="button" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')} className={`flex h-8 w-9 items-center justify-center rounded-lg ${layout === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`} aria-label="网格视图"><FontAwesomeIcon icon={faGrip} className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[var(--shadow-card)]">
                  <div className="space-y-2.5">
                    <FilterRow label="来源">{STORAGE_CHIPS.map((chip) => <Chip key={`storage-${chip.id || 'all'}`} active={storage === chip.id} onClick={() => setFilter(setStorage, chip.id)}>{chip.label}</Chip>)}</FilterRow>
                    <FilterRow label="类型">{KIND_CHIPS.map((chip) => <Chip key={`kind-${chip.id || 'all'}`} active={kind === chip.id} onClick={() => setFilter(setKind, chip.id)}>{chip.label}</Chip>)}</FilterRow>
                    <FilterRow label="状态">{BLOCK_CHIPS.map((chip) => <Chip key={`blocked-${chip.id || 'all'}`} active={blocked === chip.id} onClick={() => setFilter(setBlocked, chip.id)}>{chip.label}</Chip>)}</FilterRow>
                    {view === 'list' ? <FilterRow label="数据">{METADATA_CHIPS.map((chip) => <Chip key={`metadata-${chip.id || 'all'}`} active={metadata === chip.id} onClick={() => setFilter(setMetadata, chip.id)}>{chip.label}</Chip>)}</FilterRow> : null}
                  </div>
                  <p className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500" aria-live="polite">
                    共 <strong className="font-semibold tabular-nums text-slate-900">{resultTotal.toLocaleString('zh-CN')}</strong> 条
                    {listLoading ? <span className="inline-flex items-center gap-1.5 text-teal-700"><FontAwesomeIcon icon={faCircleNotch} className="h-3 w-3 animate-spin" />正在更新</span> : null}
                  </p>
                </div>

                <AdminTable data={listData} layout={view === 'list' ? layout : 'table'} onSelect={(item) => setSelectedResource(item.url)} onRefresh={() => { setRefreshKey((key) => key + 1); fetchStats(); }} />

                <nav className="sticky bottom-4 z-20 mx-auto flex w-fit items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white/90 p-1.5 shadow-[var(--shadow-float)] backdrop-blur-xl" aria-label="资源分页">
                  <button type="button" className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 disabled:pointer-events-none disabled:opacity-30" onClick={handlePrevPage} disabled={currentPage === 1} aria-label="上一页"><FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3" /></button>
                  <span className="min-w-16 px-1 text-center text-sm font-semibold tabular-nums text-slate-700">{currentPage} <span className="font-normal text-slate-400">/ {totalPages}</span></span>
                  <button type="button" className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 disabled:pointer-events-none disabled:opacity-30" onClick={handleNextPage} disabled={currentPage === totalPages} aria-label="下一页"><FontAwesomeIcon icon={faChevronRight} className="h-3 w-3" /></button>
                  <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />
                  <label className="sr-only" htmlFor="admin-page">跳转页码</label>
                  <input id="admin-page" type="number" min="1" max={totalPages} value={inputPage} onChange={(event) => setInputPage(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') handleJumpPage(); }} className="h-9 w-14 rounded-xl border border-slate-200 bg-white px-2 text-center text-sm tabular-nums focus:border-teal-500 focus:outline-none focus:ring-4 focus:ring-teal-500/15" />
                  <button type="button" className="h-9 rounded-xl bg-slate-900 px-3 text-sm font-semibold text-white hover:bg-slate-800" onClick={handleJumpPage}>跳转</button>
                </nav>
              </div>
            ) : null}
          </div>
        </main>
      </div>

      {selectedResource ? <AdminResourceDrawer url={selectedResource} range={range} onClose={() => setSelectedResource('')} onDeleted={handleDeleted} /> : null}
      <ToastContainer position="bottom-right" />
    </div>
  );
}
