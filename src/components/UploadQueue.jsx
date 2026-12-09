'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import {
  faCheck,
  faCloudArrowUp,
  faFileLines,
  faFilm,
  faImage,
  faMusic,
  faPlus,
  faRotateRight,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const TYPE_CHIPS = ['图片', '视频', '音频', 'PDF', 'EPUB', 'Office'];

function fileMeta(file) {
  const name = file.name || '';
  if (/\.pdf$/i.test(name)) return { label: 'PDF', icon: faFileLines, tone: 'from-rose-50 to-rose-100 text-rose-600' };
  if (/\.epub$/i.test(name)) return { label: 'EPUB', icon: faFileLines, tone: 'from-violet-50 to-violet-100 text-violet-600' };
  if (/\.docx?$/i.test(name)) return { label: 'Word', icon: faFileLines, tone: 'from-sky-50 to-sky-100 text-sky-600' };
  if (/\.xlsx?$/i.test(name)) return { label: 'Excel', icon: faFileLines, tone: 'from-emerald-50 to-emerald-100 text-emerald-600' };
  if (/\.pptx?$/i.test(name)) return { label: 'PPT', icon: faFileLines, tone: 'from-orange-50 to-orange-100 text-orange-600' };
  if ((file.type || '').startsWith('audio/')) return { label: '音频', icon: faMusic, tone: 'from-amber-50 to-amber-100 text-amber-600' };
  return { label: '文件', icon: faFileLines, tone: 'from-slate-50 to-slate-100 text-slate-500' };
}

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** 空态插画：三张倾斜的文件卡 + 上传主图标。 */
function DropIllustration({ active }) {
  return (
    <div className="relative mb-7 h-20 w-36" aria-hidden="true">
      <span className={`absolute left-2 top-3 flex h-14 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-sky-500 shadow-sm transition-transform duration-300 ${active ? '-translate-x-2 -rotate-[18deg]' : '-rotate-12'}`}>
        <FontAwesomeIcon icon={faFilm} className="h-4 w-4" />
      </span>
      <span className={`absolute right-2 top-3 flex h-14 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-rose-500 shadow-sm transition-transform duration-300 ${active ? 'translate-x-2 rotate-[18deg]' : 'rotate-12'}`}>
        <FontAwesomeIcon icon={faImage} className="h-4 w-4" />
      </span>
      <span className={`absolute left-1/2 top-0 flex h-[72px] w-16 -translate-x-1/2 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-teal-700 text-white shadow-[0_14px_28px_-10px_rgb(13_148_136/0.7)] transition-transform duration-300 ${active ? '-translate-y-2' : ''}`}>
        <FontAwesomeIcon icon={faCloudArrowUp} className="h-6 w-6" />
      </span>
    </div>
  );
}

export default function UploadQueue({ queue, onDrop, onOpenFilePicker, onPreview, onRemove, onRetry }) {
  const [isDragging, setIsDragging] = useState(false);
  const dragCounter = useRef(0);
  const empty = queue.length === 0;

  const handleDragEnter = (event) => {
    event.preventDefault();
    dragCounter.current += 1;
    if (event.dataTransfer?.types?.includes('Files')) setIsDragging(true);
  };
  const handleDragLeave = (event) => {
    event.preventDefault();
    dragCounter.current -= 1;
    if (dragCounter.current <= 0) {
      dragCounter.current = 0;
      setIsDragging(false);
    }
  };
  const handleDrop = (event) => {
    dragCounter.current = 0;
    setIsDragging(false);
    onDrop(event);
  };
  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpenFilePicker();
    }
  };

  const frame = isDragging
    ? 'border-teal-500 bg-teal-50/70 ring-4 ring-teal-500/10'
    : empty
      ? 'border-slate-200 bg-slate-50/60 hover:border-teal-300 hover:bg-teal-50/30'
      : 'border-slate-200 bg-slate-50/50';

  return (
    <div
      className={`relative rounded-[22px] border-2 border-dashed transition-colors focus-visible:border-teal-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-500/15 ${empty ? 'cursor-pointer' : ''} ${frame}`}
      onDrop={handleDrop}
      onDragOver={(event) => event.preventDefault()}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onClick={empty ? onOpenFilePicker : undefined}
      onKeyDown={handleKeyDown}
      tabIndex={empty ? 0 : undefined}
      role={empty ? 'button' : 'region'}
      aria-label={empty ? '点击、拖拽或粘贴文件到上传队列' : '上传队列，可继续拖入文件'}
    >
      {empty ? (
        <div className="np-drop-texture flex min-h-[300px] flex-col items-center justify-center rounded-[20px] px-6 py-12 text-center sm:min-h-[340px]">
          <DropIllustration active={isDragging} />
          <p className="text-lg font-bold tracking-[-0.01em] text-slate-900">{isDragging ? '松开即可加入队列' : '拖拽文件到这里'}</p>
          <p className="mt-2 text-sm text-slate-500">
            或 <span className="font-semibold text-teal-700 underline decoration-teal-300 decoration-2 underline-offset-4">点击选择文件</span>
            <span className="hidden sm:inline">，也可以直接 <kbd className="np-kbd">⌘</kbd> <kbd className="np-kbd">V</kbd> 粘贴截图</span>
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-1.5">
            {TYPE_CHIPS.map((chip) => (
              <span key={chip} className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-200">{chip}</span>
            ))}
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-400 ring-1 ring-slate-200">≤ 20 MB</span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 lg:grid-cols-4">
          {queue.map((item) => {
            const { file } = item;
            const isImage = file.type.startsWith('image/');
            const isVideo = file.type.startsWith('video/');
            const meta = fileMeta(file);
            const uploading = item.status === 'uploading';
            return (
              <article key={item.id} className="np-file-card np-fade-up group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[var(--shadow-sm)]">
                <button type="button" onClick={() => onPreview(item.id)} className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100 focus-visible:z-10 focus-visible:outline-offset-[-2px]" aria-label={`预览 ${file.name}`}>
                  {isImage ? <Image src={item.previewUrl} alt="" fill sizes="(min-width: 1024px) 220px, 45vw" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" /> : null}
                  {isVideo ? <video src={item.previewUrl} className="h-full w-full object-cover" muted /> : null}
                  {!isImage && !isVideo ? (
                    <span className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br ${meta.tone}`}>
                      <FontAwesomeIcon icon={meta.icon} className="h-6 w-6" />
                      <span className="text-xs font-bold tracking-wide">{meta.label}</span>
                    </span>
                  ) : null}
                  {isVideo ? <span className="absolute bottom-2 left-2 rounded-md bg-slate-900/70 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur">视频</span> : null}
                  {uploading ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px]">
                      <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold tabular-nums text-teal-700 shadow">{item.progress}%</span>
                    </span>
                  ) : null}
                  {item.status === 'success' ? (
                    <span className="np-pop absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-white shadow-[0_2px_8px_rgb(13_148_136/0.5)]">
                      <FontAwesomeIcon icon={faCheck} className="h-3 w-3" />
                    </span>
                  ) : null}
                  {item.status === 'error' ? <span className="absolute inset-0 bg-red-500/10 ring-2 ring-inset ring-red-400/60" /> : null}
                </button>

                {!uploading ? (
                  <button type="button" onClick={() => onRemove(item.id)} className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-slate-500 shadow-sm ring-1 ring-slate-900/5 hover:bg-white hover:text-red-600 focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100" aria-label={`移除 ${file.name}`}>
                    <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
                  </button>
                ) : null}

                <div className="flex min-w-0 flex-1 flex-col p-3">
                  <p className="truncate text-[13px] font-semibold text-slate-800" title={file.name}>{file.name}</p>
                  <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                    <span className="tabular-nums text-slate-400">{formatSize(file.size)}</span>
                    {item.status === 'ready' ? <span className="font-medium text-slate-400">待上传</span> : null}
                    {uploading ? <span className="font-semibold text-teal-700">上传中</span> : null}
                    {item.status === 'success' ? <span className="font-semibold text-teal-700">已完成</span> : null}
                    {item.status === 'error' ? (
                      <button type="button" onClick={() => onRetry(item.id)} className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold text-red-600 hover:bg-red-50" aria-label={`重试上传 ${file.name}`}>
                        <FontAwesomeIcon icon={faRotateRight} className="h-2.5 w-2.5" />重试
                      </button>
                    ) : null}
                  </div>
                  {item.status === 'error' ? <p className="mt-1.5 line-clamp-2 text-[11px] leading-4 text-red-600">{item.error}</p> : null}
                </div>
                {uploading ? (
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-100">
                    <div className="h-full bg-gradient-to-r from-teal-500 to-teal-400 transition-[width] duration-200" style={{ width: `${item.progress}%` }} />
                  </div>
                ) : null}
              </article>
            );
          })}

          <button
            type="button"
            onClick={onOpenFilePicker}
            className="group flex min-h-[150px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 text-sm font-semibold text-slate-500 hover:border-teal-300 hover:bg-teal-50/40 hover:text-teal-700"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 group-hover:bg-teal-100">
              <FontAwesomeIcon icon={faPlus} className="h-4 w-4" />
            </span>
            继续添加
          </button>
        </div>
      )}

      {isDragging && !empty ? (
        <div className="np-fade-in pointer-events-none absolute inset-0 flex items-center justify-center rounded-[20px] bg-teal-50/85 backdrop-blur-sm">
          <p className="flex items-center gap-2 text-base font-bold text-teal-800">
            <FontAwesomeIcon icon={faCloudArrowUp} className="h-5 w-5" />松开即可加入队列
          </p>
        </div>
      ) : null}
    </div>
  );
}
