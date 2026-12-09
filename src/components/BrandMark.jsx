/** Namoo Pix 品牌标：teal 渐变圆角方块 + 风景图形。 */
export default function BrandMark({ size = 36, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[30%] bg-gradient-to-br from-teal-400 via-teal-600 to-teal-800 text-white shadow-[0_6px_16px_-6px_rgb(13_148_136/0.7),inset_0_1px_0_rgb(255_255_255/0.3)] ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.58} height={size * 0.58} fill="none">
        <circle cx="16.6" cy="7.4" r="2.3" fill="currentColor" opacity="0.92" />
        <path d="M3 18.6 9.1 10.6l3.8 4.9 2.5-3.1 5.6 6.2H3Z" fill="currentColor" />
      </svg>
    </span>
  );
}
