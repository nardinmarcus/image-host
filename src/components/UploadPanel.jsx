'use client';

import Link from 'next/link';
import { faArrowRight, faLock, faPlus, faTrashCan, faUpload, faCircleNotch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import ProviderSelect from '@/components/ProviderSelect';
import UploadQueue from '@/components/UploadQueue';

const accept = [
  'image/*', 'video/*', 'audio/*', '.pdf,application/pdf', '.epub,application/epub+zip',
  '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation',
].join(',');

function Hero() {
  return (
    <div className="np-fade-up mx-auto max-w-2xl text-center">
      <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-[var(--shadow-sm)] ring-1 ring-slate-200/80">
        <span className="h-1.5 w-1.5 rounded-full bg-teal-500 shadow-[0_0_0_3px_rgb(20_184_166/0.18)]" />
        图片 · 视频 · 音频 · 文档
      </span>
      <h1 id="upload-title" className="text-balance mt-5 text-[34px] font-extrabold leading-[1.1] tracking-[-0.035em] text-slate-900 sm:text-[46px]">
        拖进来，
        <span className="bg-gradient-to-r from-teal-700 via-teal-600 to-cyan-500 bg-clip-text text-transparent">链接就好了</span>
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-[15px] leading-7 text-slate-500">
        单个文件最大 20 MB。上传后可一键复制直链、Markdown、HTML 或 BBCode。
      </p>
    </div>
  );
}

function Shell({ children }) {
  return (
    <div className="np-fade-up relative mt-10 [animation-delay:80ms]">
      <div aria-hidden="true" className="pointer-events-none absolute -inset-x-10 -top-12 h-48 bg-[radial-gradient(closest-side,rgb(20_184_166/0.16),transparent)] blur-2xl" />
      <div className="relative rounded-[28px] border border-slate-200/70 bg-white/90 p-2 shadow-[var(--shadow-float)] backdrop-blur-xl">
        {children}
      </div>
    </div>
  );
}

export default function UploadPanel({
  selectedStorage,
  onStorageChange,
  isAuth,
  queue,
  totalSizeMB,
  canUpload,
  isUploading,
  fileInputRef,
  onFileChange,
  onDrop,
  onPreview,
  onRemove,
  onRetry,
  onUploadAll,
  onClear,
}) {
  const openFilePicker = () => fileInputRef.current?.click();
  const successful = queue.filter((item) => item.status === 'success').length;
  const pending = queue.filter((item) => item.status !== 'success').length;

  return (
    <section aria-labelledby="upload-title">
      <Hero />

      {!isAuth ? (
        <Shell>
          <div className="np-drop-texture flex min-h-[320px] flex-col items-center justify-center rounded-[22px] border-2 border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-[var(--shadow-card)] ring-1 ring-slate-200/80">
              <FontAwesomeIcon icon={faLock} className="h-5 w-5" />
            </span>
            <h2 className="mt-6 text-lg font-bold text-slate-900">登录后即可上传</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">上传仅对已登录用户开放，账号由站点管理员分配。登录后可选择发送到 Telegram 频道或可删除托管。</p>
            <Link href="/login" className="group mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-teal-600 px-6 text-sm font-semibold text-white shadow-[var(--shadow-brand)] hover:bg-teal-700">
              登录后上传
              <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Shell>
      ) : (
        <Shell>
          <div className="px-2 pb-3 pt-1.5 sm:px-3">
            <ProviderSelect value={selectedStorage} onChange={onStorageChange} />
          </div>

          <UploadQueue
            queue={queue}
            onDrop={onDrop}
            onOpenFilePicker={openFilePicker}
            onPreview={onPreview}
            onRemove={onRemove}
            onRetry={onRetry}
          />
          <input id="file-upload" ref={fileInputRef} type="file" className="hidden" onChange={onFileChange} multiple accept={accept} />

          <div className="flex flex-col gap-3 px-2 pb-1 pt-3 sm:flex-row sm:items-center sm:justify-between sm:px-3">
            <p className="text-sm text-slate-500" aria-live="polite">
              {queue.length ? (
                <>
                  待上传 <strong className="font-semibold tabular-nums text-slate-900">{pending}</strong> 个 · 共 <strong className="font-semibold tabular-nums text-slate-900">{totalSizeMB}</strong> MB
                  {successful ? <span className="ml-2 font-medium text-teal-700">· 已完成 {successful}</span> : null}
                </>
              ) : (
                '队列为空，添加文件后即可上传'
              )}
            </p>
            <div className="grid grid-cols-[auto_auto_1fr] gap-2 sm:flex">
              <button type="button" onClick={openFilePicker} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 shadow-[var(--shadow-sm)] hover:border-slate-300 hover:bg-slate-50" aria-label="添加文件">
                <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" /><span className="hidden sm:inline">添加</span>
              </button>
              <button type="button" disabled={!queue.length || isUploading} onClick={onClear} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-semibold text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:pointer-events-none disabled:opacity-40" aria-label="清空队列">
                <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" /><span className="hidden sm:inline">清空</span>
              </button>
              <button type="button" disabled={!canUpload || isUploading} onClick={onUploadAll} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 text-sm font-semibold text-white shadow-[var(--shadow-brand)] hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none">
                <FontAwesomeIcon icon={isUploading ? faCircleNotch : faUpload} className={`h-3.5 w-3.5 ${isUploading ? 'animate-spin' : ''}`} />
                {isUploading ? '上传中…' : '开始上传'}
              </button>
            </div>
          </div>
        </Shell>
      )}
    </section>
  );
}
