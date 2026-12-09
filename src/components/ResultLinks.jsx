'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { faCheck, faCircleCheck, faCopy, faFileLines, faFilm, faMusic } from '@fortawesome/free-solid-svg-icons';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import { faCloud } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const formats = [
  { id: 'viewLinks', label: '直链', format: (file) => file.url },
  { id: 'markdownLinks', label: 'Markdown', format: (file) => `![${file.name}](${file.url})` },
  { id: 'htmlLinks', label: 'HTML', format: (file) => `<img src="${file.url}" alt="${file.name}" />` },
  { id: 'bbcodeLinks', label: 'BBCode', format: (file) => `[img]${file.url}[/img]` },
];

function previewType(file) {
  if (file.type.startsWith('image/')) return 'img';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/')) return 'audio';
  return 'doc';
}

function Thumb({ file }) {
  const type = previewType(file);
  if (type === 'img') {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={file.url} alt="" className="h-full w-full object-cover" loading="lazy" />;
  }
  const icon = type === 'video' ? faFilm : type === 'audio' ? faMusic : faFileLines;
  return <FontAwesomeIcon icon={icon} className="h-4 w-4 text-slate-400" />;
}

export default function ResultLinks({ uploadedFiles, activeTab, onTabChange, onPreviewClick }) {
  const [copiedKey, setCopiedKey] = useState('');
  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  if (!uploadedFiles.length) return null;

  const activeFormat = formats.find((format) => format.id === activeTab) || formats[0];

  const copy = async (value, key, message) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopiedKey(''), 1600);
      if (message) toast.success(message);
    } catch {
      toast.error('复制失败，请检查浏览器权限');
    }
  };

  const allCopied = copiedKey === `all-${activeFormat.id}`;

  return (
    <section className="np-fade-up mt-14" aria-labelledby="result-title">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 ring-1 ring-teal-100">
            <FontAwesomeIcon icon={faCircleCheck} className="h-5 w-5" />
          </span>
          <div>
            <h2 id="result-title" className="text-lg font-extrabold tracking-[-0.01em] text-slate-900">上传完成</h2>
            <p className="text-sm text-slate-500"><span className="tabular-nums">{uploadedFiles.length}</span> 个文件 · 点击右侧代码即可复制</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1" role="tablist" aria-label="链接格式">
            {formats.map((format) => {
              const selected = activeFormat.id === format.id;
              return (
                <button key={format.id} type="button" role="tab" aria-selected={selected} onClick={() => onTabChange(format.id)} className={`rounded-[10px] px-3 py-1.5 text-[13px] font-semibold ${selected ? 'bg-white text-slate-900 shadow-[0_1px_3px_rgb(15_23_42/0.12)]' : 'text-slate-500 hover:text-slate-800'}`}>
                  {format.label}
                </button>
              );
            })}
          </div>
          <button type="button" onClick={() => copy(uploadedFiles.map((file) => activeFormat.format(file)).join('\n'), `all-${activeFormat.id}`, `已复制全部 ${activeFormat.label}`)} className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800">
            <FontAwesomeIcon icon={allCopied ? faCheck : faCopy} className="h-3.5 w-3.5" />
            {allCopied ? '已复制' : '复制全部'}
          </button>
        </div>
      </div>

      <ul className="mt-5 divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[var(--shadow-card)]">
        {uploadedFiles.map((file) => {
          const value = activeFormat.format(file);
          const key = `${file.id}-${activeFormat.id}`;
          const copied = copiedKey === key;
          return (
            <li key={file.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-3.5">
              <button type="button" onClick={() => onPreviewClick(file.url, previewType(file))} className="flex min-w-0 items-center gap-3 text-left sm:w-64 sm:shrink-0" aria-label={`预览 ${file.name}`}>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200/70">
                  <Thumb file={file} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-800" title={file.name}>{file.name}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <FontAwesomeIcon icon={file.storage === 'tgchannel' ? faTelegram : faCloud} className="h-3 w-3 text-teal-600" />
                    {file.storage === 'tgchannel' ? 'Telegram 频道' : '可删除托管'}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => copy(value, key)}
                className={`group flex h-11 min-w-0 flex-1 items-center gap-3 rounded-xl px-3.5 text-left ring-1 ${copied ? 'bg-teal-50 ring-teal-200' : 'bg-slate-50 ring-slate-200/70 hover:bg-white hover:ring-teal-300'}`}
                aria-label={`复制 ${file.name} 的 ${activeFormat.label}`}
              >
                <code className={`min-w-0 flex-1 truncate font-mono text-xs ${copied ? 'text-teal-800' : 'text-slate-600'}`}>{value}</code>
                <span className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold ${copied ? 'text-teal-700' : 'text-slate-400 group-hover:text-teal-700'}`}>
                  <FontAwesomeIcon icon={copied ? faCheck : faCopy} className="h-3.5 w-3.5" />
                  {copied ? '已复制' : '复制'}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
