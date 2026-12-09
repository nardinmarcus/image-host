'use client';

import { useState, useEffect } from 'react';
import Switcher from '@/components/SwitchButton';
import { toast } from 'react-toastify';
import TooltipItem from '@/components/Tooltip';
import { PhotoProvider, PhotoView } from 'react-photo-view';
import { formatTimeDisplay } from '@/lib/time';
import { formatBytes, metadataStatusClass, metadataStatusLabel } from '@/components/admin/adminFormat';
import {
  getStorage,
  getStorageLabel,
  getKind,
  getKindLabel,
  getDocBadge,
  isBlocked,
} from '@/lib/mediaMeta';

function resolveUrl(url) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return url?.startsWith('/file/') ||
    url?.startsWith('/cfile/') ||
    url?.startsWith('/rfile/')
    ? `${origin}/api${url}`
    : url;
}

function isImageKind(item) {
  return getKind(item) === 'image';
}
function isVideoKind(item) {
  return getKind(item) === 'video';
}

/**
 * 资源浏览器：保留表格/网格与快速操作，详情由父层抽屉统一承载。
 */
export default function AdminTable({ data: initialData = [], layout = 'table', onSelect, onRefresh }) {
  const [data, setData] = useState(initialData);

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => toast.success('链接复制成功'));
  };

  const deleteItem = async (initName) => {
    try {
      const res = await fetch(`/api/admin/delete`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: initName }),
      });
      const res_data = await res.json();
      if (res_data.success) {
        toast.success('删除成功');
        setData((prev) => prev.filter((item) => item.url !== initName));
        onRefresh?.();
      } else {
        toast.error(res_data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDelete = async (url) => {
    const storage = getStorage(url);
    const msg =
      storage === 'tg' || storage === 'file'
        ? '将从站内移除记录。\n注意：Telegram 频道中的文件不会被删除。\n确定继续？'
        : storage === 'r2'
          ? '将删除 R2 对象与站内记录，链接将不可访问。\n确定继续？'
          : '确定删除该项目？';
    if (window.confirm(msg)) await deleteItem(url);
  };

  const renderPreview = (item, className = 'w-full h-full object-cover') => {
    const url = typeof item === 'string' ? item : item.url;
    const full = resolveUrl(url);
    const kind = getKind(typeof item === 'string' ? { url } : item);
    if (kind === 'image') {
      return <img src={full} alt="" className={className} />;
    }
    if (kind === 'video') {
      return <video src={full} className={className} muted playsInline />;
    }
    const badge = getDocBadge(typeof item === 'string' ? { url } : item);
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 text-slate-500 text-[11px] font-bold tracking-wide">
        {badge}
      </div>
    );
  };

  const StorageBadge = ({ url }) => {
    const s = getStorage(url);
    const colors = {
      r2: 'bg-sky-50 text-sky-700 ring-sky-100',
      tg: 'bg-violet-50 text-violet-700 ring-violet-100',
      file: 'bg-slate-100 text-slate-600 ring-slate-200',
      other: 'bg-slate-100 text-slate-500 ring-slate-200',
    };
    return (
      <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${colors[s]}`}>
        {getStorageLabel(s)}
      </span>
    );
  };

  const KindBadge = ({ item }) => (
    <span
      className="inline-block whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200"
      title={item.mime || ''}
    >
      {getKindLabel(getKind(item))}
    </span>
  );

  // —— 网格视图（C）——
  if (layout === 'grid') {
    return (
      <div>
        {data.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-center text-sm text-slate-400">暂无资源</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {data.map((item, index) => {
              const full = resolveUrl(item.url);
              return (
                <div
                  key={`${item.id ?? item.url}-${index}`}
                  className="np-file-card group bg-white border border-slate-200/70 rounded-2xl overflow-hidden flex flex-col shadow-[var(--shadow-card)]"
                >
                  <button
                    type="button"
                    className="aspect-square w-full overflow-hidden bg-slate-100 cursor-pointer relative text-left focus-visible:outline-offset-[-2px]"
                    onClick={() => onSelect?.(item)}
                    aria-label={`查看资源详情：${item.url}`}
                  >
                    {renderPreview(item, 'w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]')}
                    {isBlocked(item.rating) && (
                      <span className="absolute top-2 left-2 rounded-full bg-red-500/90 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                        拉黑
                      </span>
                    )}
                  </button>
                  <div className="p-3 space-y-1.5 flex-1 flex flex-col">
                    <div className="flex gap-1 flex-wrap">
                      <StorageBadge url={item.url} />
                      <KindBadge item={item} />
                    </div>
                    <p className="font-mono text-[11px] text-slate-600 truncate" title={item.url}>
                      {item.url}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatTimeDisplay(item.time)} · PV {item.total ?? 0}
                    </p>
                    <p className="text-[11px] text-slate-400">{formatBytes(item.size_bytes)} · {metadataStatusLabel(item.metadata_status)}</p>
                    <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-2">
                      <button
                        type="button"
                        className="rounded-md px-1.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                        onClick={() => handleCopy(full)}
                      >
                        复制
                      </button>
                      <button
                        type="button"
                        className="rounded-md px-1.5 py-1 text-xs font-semibold text-slate-400 hover:bg-red-50 hover:text-red-600"
                        onClick={() => handleDelete(item.url)}
                      >
                        删除
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // —— 表视图（A）——
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/70 bg-white shadow-[var(--shadow-card)]">
      {data.length === 0 ? (
        <div className="py-20 text-center text-sm text-slate-400">暂无资源</div>
      ) : (
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200/70 bg-slate-50/80 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2.5 px-3 font-medium sticky left-0 bg-slate-50 z-10 pl-4">预览</th>
              <th className="py-2.5 px-3 font-medium">路径</th>
              <th className="py-2.5 px-3 font-medium">来源</th>
              <th className="py-2.5 px-3 font-medium">类型</th>
              <th className="py-2.5 px-3 font-medium">大小</th>
              <th className="py-2.5 px-3 font-medium">时间</th>
              <th className="py-2.5 px-3 font-medium">最近访问</th>
              <th className="py-2.5 px-3 font-medium">IP</th>
              <th className="py-2.5 px-3 font-medium">PV</th>
              <th className="py-2.5 px-3 font-medium sticky right-0 bg-slate-50 z-10 pr-4 text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            <PhotoProvider maskOpacity={0.5}>
              {data.map((item, index) => {
                const full = resolveUrl(item.url);
                const previewable = isImageKind(item) || isVideoKind(item);
                return (
                  <tr key={`${item.id ?? item.url}-${index}`} className="group border-t border-slate-100 first:border-t-0 hover:bg-slate-50/70">
                    <td className="p-2.5 pl-4 sticky left-0 bg-white group-hover:bg-slate-50 z-10 w-16">
                      <div className="w-11 h-11 rounded-xl overflow-hidden ring-1 ring-slate-200/80 bg-slate-50">
                        {previewable ? (
                          isVideoKind(item) ? (
                            <PhotoView
                              width={400}
                              height={400}
                              render={({ attrs }) => {
                                return (
                                  <div {...attrs} className={`flex-none bg-white ${attrs.className || ''}`}>
                                    {renderPreview(item)}
                                  </div>
                                );
                              }}
                            >
                              {renderPreview(item)}
                            </PhotoView>
                          ) : (
                            <PhotoView src={full}>{renderPreview(item)}</PhotoView>
                          )
                        ) : (
                          renderPreview(item)
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2 max-w-[200px]">
                      <button
                        type="button"
                        className="text-left font-mono text-xs font-medium text-slate-800 truncate block w-full hover:text-teal-700"
                        onClick={() => onSelect?.(item)}
                        title={item.url}
                      >
                        {item.url}
                      </button>
                      {isBlocked(item.rating) && (
                        <span className="mt-1 inline-block rounded-full bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-600">已拉黑</span>
                      )}
                    </td>
                    <td className="px-3 py-2"><StorageBadge url={item.url} /></td>
                    <td className="px-3 py-2"><KindBadge item={item} /></td>
                    <td className="px-3 py-2 text-xs text-slate-600 whitespace-nowrap">
                      <span>{formatBytes(item.size_bytes)}</span>
                      <span className={`mt-1 block w-fit rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${metadataStatusClass(item.metadata_status)}`}>{metadataStatusLabel(item.metadata_status)}</span>
                    </td>
                    <td className="px-3 py-2 text-slate-500 whitespace-nowrap text-xs">
                      {formatTimeDisplay(item.time)}
                    </td>
                    <td className="px-3 py-2 text-slate-500 whitespace-nowrap text-xs">{formatTimeDisplay(item.last_accessed_at) || '尚无访问'}</td>
                    <td className="px-3 py-2 text-slate-500 max-w-[100px] truncate text-xs">
                      <TooltipItem tooltipsText={item.ip} position="bottom">{item.ip}</TooltipItem>
                    </td>
                    <td className="px-3 py-2 text-slate-700 tabular-nums">
                      {item.total ?? 0}
                    </td>
                    <td className="px-3 py-2 pr-4 sticky right-0 bg-white group-hover:bg-slate-50 z-10">
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          type="button"
                          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                          onClick={() => handleCopy(full)}
                        >
                          复制
                        </button>
                        <Switcher initialChecked={item.rating} initName={item.url} />
                        <button
                          type="button"
                          onClick={() => handleDelete(item.url)}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 ring-1 ring-inset ring-red-200 hover:bg-red-50"
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </PhotoProvider>
          </tbody>
        </table>
      )}

    </div>
  );
}
