"use client";
import { signIn } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faCheck,
  faCircleExclamation,
  faCircleNotch,
  faCopy,
  faEye,
  faEyeSlash,
  faLock,
  faShieldHalved,
  faUser,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";
import BrandMark from "@/components/BrandMark";

/** 一张「照片」：纯 CSS/SVG 绘制的风景，避免外链图片。 */
function PhotoCard({ tone, className }) {
  const palettes = {
    dusk: { sky: "from-amber-200 via-rose-300 to-fuchsia-400", sun: "#fff7ed", hill1: "#9d174d", hill2: "#701a75" },
    sea: { sky: "from-sky-200 via-cyan-300 to-teal-500", sun: "#f0fdfa", hill1: "#115e59", hill2: "#134e4a" },
  };
  const p = palettes[tone];
  return (
    <div className={`absolute rounded-[20px] bg-white p-2 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.55)] ${className}`}>
      <div className={`relative h-full w-full overflow-hidden rounded-[14px] bg-gradient-to-b ${p.sky}`}>
        <svg viewBox="0 0 200 160" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <circle cx="140" cy="52" r="18" fill={p.sun} opacity="0.95" />
          <path d="M0 118 46 78l30 26 40-44 84 70v30H0Z" fill={p.hill1} opacity="0.75" />
          <path d="M0 138 60 104l42 22 38-20 60 30v24H0Z" fill={p.hill2} />
        </svg>
      </div>
    </div>
  );
}

function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-[#042f2e] text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14">
      {/* 极光光斑 */}
      <div aria-hidden="true" className="np-drift pointer-events-none absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-teal-400/30 blur-[90px]" />
      <div aria-hidden="true" className="np-drift pointer-events-none absolute -bottom-32 right-[-6rem] h-[30rem] w-[30rem] rounded-full bg-cyan-400/20 blur-[100px] [animation-delay:-6s]" />
      <div aria-hidden="true" className="np-dot-grid pointer-events-none absolute inset-0" />

      <Link href="/" className="relative flex w-fit items-center gap-3">
        <BrandMark size={40} />
        <span className="text-xl font-extrabold tracking-[-0.02em]">Namoo Pix</span>
      </Link>

      {/* 照片 → 链接 的叙事插画 */}
      <div className="relative mx-auto h-[300px] w-full max-w-[420px]" aria-hidden="true">
        <PhotoCard tone="dusk" className="np-float-a left-2 top-6 h-[210px] w-[220px]" />
        <PhotoCard tone="sea" className="np-float-b right-2 top-0 h-[220px] w-[230px] [animation-delay:-3s]" />
        <div className="np-float-c absolute bottom-2 left-1/2 flex w-[300px] -translate-x-1/2 items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-3 shadow-[0_20px_40px_-16px_rgb(0_0_0/0.6)] backdrop-blur-xl">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-400 text-teal-950">
            <FontAwesomeIcon icon={faCheck} className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold">链接已复制</span>
            <span className="block truncate font-mono text-[11px] text-teal-100/70">image.namooca.com/file/a7f3e1.webp</span>
          </span>
          <FontAwesomeIcon icon={faCopy} className="h-3.5 w-3.5 text-white/50" />
        </div>
      </div>

      <div className="relative">
        <h2 className="text-[40px] font-extrabold leading-[1.1] tracking-[-0.035em] xl:text-[44px]">
          图片进来，<br />
          <span className="bg-gradient-to-r from-teal-200 to-cyan-200 bg-clip-text text-transparent">链接出去。</span>
        </h2>
        <p className="mt-4 max-w-sm text-[15px] leading-7 text-teal-50/70">
          拖拽、粘贴或选择文件，Namoo Pix 会稳妥托管，并给你直链、Markdown 与 HTML。
        </p>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-teal-50/80">
          <li className="flex items-center gap-2"><FontAwesomeIcon icon={faWandMagicSparkles} className="h-3.5 w-3.5 text-teal-300" />秒级直链</li>
          <li className="flex items-center gap-2"><FontAwesomeIcon icon={faCopy} className="h-3.5 w-3.5 text-teal-300" />四种格式一键复制</li>
          <li className="flex items-center gap-2"><FontAwesomeIcon icon={faShieldHalved} className="h-3.5 w-3.5 text-teal-300" />可控删除与拉黑</li>
        </ul>
      </div>
    </aside>
  );
}

const inputClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 text-[15px] text-slate-900 shadow-[0_1px_2px_rgb(15_23_42/0.04)] placeholder:text-slate-400 hover:border-slate-300 focus:border-teal-500 focus:outline-none focus:ring-4 focus:ring-teal-500/15 focus-visible:outline-none aria-[invalid=true]:border-red-300 aria-[invalid=true]:focus:ring-red-500/15";

export function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status !== "idle") return;
    if (!username.trim() || !password) {
      setError("请输入用户名和密码");
      return;
    }
    setError("");
    setStatus("loading");
    try {
      const result = await signIn("credentials", { redirect: false, username, password });
      if (result?.error) {
        setError("用户名或密码不正确，请核对后重试");
        setStatus("idle");
        return;
      }
      setStatus("success");
      window.location.reload();
    } catch {
      setError("登录服务暂时不可用，请稍后重试");
      setStatus("idle");
    }
  };

  const invalid = Boolean(error);

  return (
    <main className="grid min-h-[100dvh] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <BrandPanel />

      <section className="relative flex flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 lg:hidden">
            <BrandMark size={32} />
            <span className="text-[17px] font-extrabold tracking-[-0.02em] text-slate-900">Namoo Pix</span>
          </Link>
          <Link href="/" className="ml-auto inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900">
            <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" />
            返回首页
          </Link>
        </div>

        <div className="np-fade-up m-auto w-full max-w-[380px] py-12">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700">Sign in</p>
          <h1 className="mt-2 text-[30px] font-extrabold tracking-[-0.03em] text-slate-900">欢迎回来</h1>
          <p className="mt-2 text-[15px] leading-7 text-slate-500">登录后即可上传文件；管理员会自动进入后台。</p>

          <form className="mt-9 space-y-5" onSubmit={handleSubmit} noValidate>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="username">用户名</label>
              <div className="relative">
                <FontAwesomeIcon icon={faUser} className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); if (error) setError(""); }}
                  className={`${inputClass} pr-4`}
                  placeholder="输入用户名"
                  autoComplete="username"
                  autoFocus
                  spellCheck={false}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? "login-error" : undefined}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="password">密码</label>
              <div className="relative">
                <FontAwesomeIcon icon={faLock} className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); if (error) setError(""); }}
                  className={`${inputClass} pr-12`}
                  placeholder="输入密码"
                  autoComplete="current-password"
                  aria-invalid={invalid}
                  aria-describedby={invalid ? "login-error" : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label={showPassword ? "隐藏密码" : "显示密码"}
                  aria-pressed={showPassword}
                >
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="h-4 w-4" />
                </button>
              </div>
            </div>

            {error ? (
              <p id="login-error" role="alert" className="np-pop flex items-start gap-2.5 rounded-xl bg-red-50 px-3.5 py-3 text-sm leading-5 text-red-700 ring-1 ring-red-100">
                <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={status !== "idle"}
              className="group mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-600 text-[15px] font-semibold text-white shadow-[var(--shadow-brand)] hover:bg-teal-700 disabled:cursor-wait disabled:opacity-80"
            >
              {status === "loading" ? <><FontAwesomeIcon icon={faCircleNotch} className="h-4 w-4 animate-spin" />正在验证…</> : null}
              {status === "success" ? <><FontAwesomeIcon icon={faCheck} className="h-4 w-4" />登录成功，正在跳转</> : null}
              {status === "idle" ? <>登录<FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" /></> : null}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400">账号由站点管理员分配，暂不开放注册。</p>
        </div>
      </section>
    </main>
  );
}
