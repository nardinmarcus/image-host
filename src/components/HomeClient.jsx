"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import { ToastContainer, toast } from "react-toastify";
import Link from "next/link";
import Footer from "@/components/Footer";
import UploadPanel from "@/components/UploadPanel";
import ResultLinks from "@/components/ResultLinks";
import BrandMark from "@/components/BrandMark";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGauge, faRightFromBracket, faXmark } from "@fortawesome/free-solid-svg-icons";

const primaryAction =
  "inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 text-sm font-semibold text-white shadow-[var(--shadow-brand)] hover:bg-teal-700";
const secondaryAction =
  "inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 shadow-[var(--shadow-sm)] hover:border-slate-300 hover:bg-slate-50";
const previewCard = "rounded-2xl bg-white p-8 shadow-2xl";

function isPdfFile(file) {
  const type = (file.type || "").toLowerCase();
  return type === "application/pdf" || type === "application/x-pdf" || /\.pdf$/i.test(file.name || "");
}

function isEpubFile(file) {
  const type = (file.type || "").toLowerCase();
  return type === "application/epub+zip" || type === "application/epub" || /\.epub$/i.test(file.name || "");
}

function isOfficeFile(file) {
  return /\.(doc|docx|xls|xlsx|ppt|pptx)$/i.test(file.name || "");
}

function isAudioFile(file) {
  return (file.type || "").startsWith("audio/") || /\.(mp3|m4a|wav|ogg|flac|aac)$/i.test(file.name || "");
}

function fileFingerprint(file) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

function newQueueItem(file) {
  return {
    id: crypto.randomUUID(),
    file,
    previewUrl: URL.createObjectURL(file),
    status: "ready",
    progress: 0,
    error: "",
  };
}

function uploadWithProgress(url, file, onProgress) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const body = new FormData();
    body.append("file", file);

    request.open("POST", url);
    request.responseType = "json";
    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    });
    request.addEventListener("error", () => reject(new Error("网络连接中断，请重试")));
    request.addEventListener("abort", () => reject(new Error("上传已取消")));
    request.addEventListener("load", () => {
      const bodyData = request.response || {};
      if (request.status >= 200 && request.status < 300 && bodyData.url) {
        resolve(bodyData);
        return;
      }
      reject(new Error(bodyData.message || `上传失败（${request.status || "未知错误"}）`));
    });
    request.send(body);
  });
}

async function runWithConcurrency(items, worker, limit = 2) {
  const results = [];
  let nextIndex = 0;
  const run = async () => {
    while (nextIndex < items.length) {
      const item = items[nextIndex++];
      results.push(await worker(item));
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

/** 首页交互层：上传队列、存储去向确认与结果分发。 */
export default function HomeClient({
  initialTotal = "?",
  initialIp = "",
  initialRole = "",
  initialIsAuth = false,
}) {
  const [queue, setQueue] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeTab, setActiveTab] = useState("viewLinks");
  const [total, setTotal] = useState(initialTotal);
  const [selectedStorage, setSelectedStorage] = useState("tgchannel");
  const [boxType, setBoxType] = useState("img");

  const queueRef = useRef(queue);
  const fileInputRef = useRef(null);
  const isAuth = initialIsAuth;
  const role = initialRole;

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    return () => {
      queueRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  const updateQueueItem = (id, patch) => {
    setQueue((items) =>
      items.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const addFiles = useCallback((fileList) => {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const known = new Set([
      ...queueRef.current.map((item) => fileFingerprint(item.file)),
      ...uploadedFiles.map((item) => item.fingerprint),
    ]);
    const uniqueFiles = incoming.filter((file) => !known.has(fileFingerprint(file)));
    if (!uniqueFiles.length) {
      toast.info("这些文件已经在队列或上传结果中");
      return;
    }
    if (uniqueFiles.length !== incoming.length) {
      toast.info("已跳过重复文件");
    }
    setQueue((items) => [...items, ...uniqueFiles.map(newQueueItem)]);
  }, [uploadedFiles]);

  const handleFileChange = (event) => {
    addFiles(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    addFiles(event.dataTransfer.files);
  };

  const handlePaste = useCallback((event) => {
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
    ) {
      return;
    }

    const pastedFiles = Array.from(event.clipboardData?.items || [])
      .filter((item) => item.kind === "file")
      .map((item) => item.getAsFile())
      .filter(Boolean);
    if (!pastedFiles.length) return;

    event.preventDefault();
    addFiles(pastedFiles);
  }, [addFiles]);

  useEffect(() => {
    if (!isAuth) return undefined;
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [handlePaste, isAuth]);

  const handleRemove = (id) => {
    const item = queueRef.current.find((candidate) => candidate.id === id);
    if (!item || item.status === "uploading") return;
    URL.revokeObjectURL(item.previewUrl);
    setQueue((items) => items.filter((candidate) => candidate.id !== id));
  };

  const handleClear = () => {
    const retained = queueRef.current.filter((item) => item.status === "uploading");
    queueRef.current
      .filter((item) => item.status !== "uploading")
      .forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setQueue(retained);
  };

  const uploadItem = async (id) => {
    const item = queueRef.current.find((candidate) => candidate.id === id);
    if (!item || item.status === "uploading" || item.status === "success") return false;

    updateQueueItem(id, { status: "uploading", progress: 0, error: "" });
    try {
      const result = await uploadWithProgress(
        `/api/enableauthapi/${selectedStorage}`,
        item.file,
        (progress) => updateQueueItem(id, { progress })
      );
      updateQueueItem(id, { status: "success", progress: 100, error: "" });
      setUploadedFiles((files) => [
        ...files,
        {
          id,
          name: item.file.name,
          type: item.file.type,
          url: result.url,
          fingerprint: fileFingerprint(item.file),
          storage: selectedStorage,
        },
      ]);
      setTotal((value) => {
        const number = Number(value);
        return Number.isFinite(number) ? number + 1 : value;
      });
      return true;
    } catch (error) {
      updateQueueItem(id, {
        status: "error",
        progress: 0,
        error: error.message || "上传失败，请重试",
      });
      return false;
    }
  };

  const handleUploadAll = async () => {
    const uploadable = queueRef.current.filter(
      (item) => item.status === "ready" || item.status === "error"
    );
    if (!uploadable.length) {
      toast.info("没有可上传的文件");
      return;
    }
    const results = await runWithConcurrency(uploadable, (item) => uploadItem(item.id));
    const successCount = results.filter(Boolean).length;
    if (successCount) toast.success(`${successCount} 个文件已上传`);
    if (successCount !== uploadable.length) toast.error("部分文件上传失败，可在队列中重试");
  };

  const handlePreview = (id) => {
    const item = queueRef.current.find((candidate) => candidate.id === id);
    if (!item) return;
    const file = item.file;
    if (file.type.startsWith("image/")) setBoxType("img");
    else if (file.type.startsWith("video/")) setBoxType("video");
    else if (isAudioFile(file)) setBoxType("audio");
    else if (isPdfFile(file)) setBoxType("pdf");
    else if (isEpubFile(file) || isOfficeFile(file)) setBoxType("doc");
    else setBoxType("other");
    setSelectedImage(item.previewUrl);
  };

  const totalSizeMB = (queue.reduce((sum, item) => sum + item.file.size, 0) / (1024 * 1024)).toFixed(2);
  const canUpload = queue.some((item) => item.status === "ready" || item.status === "error");
  const isUploading = queue.some((item) => item.status === "uploading");

  const totalLabel = Number.isFinite(Number(total)) ? Number(total).toLocaleString('zh-CN') : '';

  const renderNavAction = () => {
    if (!isAuth) return <Link href="/login" className={primaryAction}>登录</Link>;
    if (role === "admin") {
      return (
        <Link href="/admin" className={secondaryAction}>
          <FontAwesomeIcon icon={faGauge} className="h-3.5 w-3.5 text-teal-600" />管理后台
        </Link>
      );
    }
    return (
      <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className={secondaryAction}>
        <FontAwesomeIcon icon={faRightFromBracket} className="h-3.5 w-3.5 text-slate-400" />登出
      </button>
    );
  };

  return (
    <main className="flex min-h-[100dvh] flex-col overflow-x-clip">
      <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/70 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandMark size={34} />
            <span className="text-[17px] font-extrabold tracking-[-0.02em] text-slate-900">Namoo Pix</span>
          </Link>
          <div className="flex items-center gap-3">
            {totalLabel ? (
              <span className="hidden items-center gap-1.5 text-xs font-medium text-slate-500 sm:inline-flex">
                已托管 <strong className="font-semibold tabular-nums text-slate-800">{totalLabel}</strong> 个文件
              </span>
            ) : null}
            {renderNavAction()}
          </div>
        </nav>
      </header>

      <div className="mx-auto w-full max-w-5xl flex-1 px-5 py-12 sm:px-6 sm:py-16">
        <UploadPanel
          selectedStorage={selectedStorage}
          onStorageChange={setSelectedStorage}
          isAuth={isAuth}
          queue={queue}
          totalSizeMB={totalSizeMB}
          canUpload={canUpload}
          isUploading={isUploading}
          fileInputRef={fileInputRef}
          onFileChange={handleFileChange}
          onDrop={handleDrop}
          onPreview={handlePreview}
          onRemove={handleRemove}
          onRetry={uploadItem}
          onUploadAll={handleUploadAll}
          onClear={handleClear}
        />

        <ResultLinks
          uploadedFiles={uploadedFiles}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onPreviewClick={(url, type) => {
            setBoxType(type);
            setSelectedImage(url);
          }}
        />
      </div>

      {selectedImage && (
        <div className="np-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-6 backdrop-blur-md" onClick={() => setSelectedImage(null)} role="dialog" aria-modal="true" aria-label="文件预览">
          <button type="button" className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 backdrop-blur-md hover:bg-white/20" onClick={() => setSelectedImage(null)} aria-label="关闭预览">
            <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
          </button>
          <div className="np-pop relative flex max-h-[90vh] max-w-5xl flex-col items-center">
            {boxType === "img" ? <img src={selectedImage} alt="预览" className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl" /> : null}
            {boxType === "video" ? <video src={selectedImage} className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl" controls /> : null}
            {boxType === "audio" ? <div className={previewCard} onClick={(event) => event.stopPropagation()}><audio src={selectedImage} controls className="w-80 max-w-full" /></div> : null}
            {boxType === "pdf" ? <div className={previewCard} onClick={(event) => event.stopPropagation()}><a href={selectedImage} target="_blank" rel="noopener noreferrer" className={primaryAction}>在新标签打开 PDF</a></div> : null}
            {boxType === "doc" ? <div className={previewCard} onClick={(event) => event.stopPropagation()}><a href={selectedImage} target="_blank" rel="noopener noreferrer" download className={primaryAction}>下载文档</a></div> : null}
            {boxType === "other" ? <div className={`${previewCard} text-sm text-slate-600`}>暂不支持预览此文件类型</div> : null}
          </div>
        </div>
      )}

      <ToastContainer position="bottom-right" />
      <Footer />
    </main>
  );
}
