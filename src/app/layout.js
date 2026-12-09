import localFont from "next/font/local";
import "./globals.css";
import 'react-toastify/dist/ReactToastify.css';
import 'react-toastify/ReactToastify.min.css';
import 'react-photo-view/dist/react-photo-view.css';
import { GoogleAnalytics } from '@next/third-parties/google'


// 自托管字体：构建不依赖 Google Fonts 网络（Cloudflare 构建机上 next/font/google 会解析失败）
const jakarta = localFont({
  src: "./fonts/PlusJakartaSans-Variable-latin.woff2",
  weight: "400 800",
  style: "normal",
  display: "swap",
});

export const metadata = {
  title: "Namoo Pix — 图床",
  description: "Namoo Pix · 简洁的图片与文件托管",
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body className={jakarta.className}>{children}</body>
      <GoogleAnalytics gaId="G-JVKEXR5XSG" />
    </html>
  );
}
