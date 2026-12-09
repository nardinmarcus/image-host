import BrandMark from '@/components/BrandMark';

export default function Footer() {
  return (
    <footer className="mt-auto w-full py-10">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-5 text-xs text-slate-400 sm:flex-row sm:px-6">
        <p className="flex items-center gap-2">
          <BrandMark size={18} />
          © {new Date().getFullYear()} Namoo Pix
        </p>
        <a
          href="https://github.com/nardinmarcus/image-host"
          className="font-medium text-slate-500 hover:text-teal-700"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub ↗
        </a>
      </div>
    </footer>
  );
}
