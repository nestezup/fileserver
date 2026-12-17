import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Serif_KR } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 제목용 명조. 한글은 subsets에 없어 미리 받지 않고(preload: false) 쓰는 글자 묶음만 내려받는다.
const notoSerifKr = Noto_Serif_KR({
  variable: "--font-serif-kr",
  weight: ["500", "700"],
  preload: false,
});

export const metadata: Metadata = {
  title: "한빛 파일 서버",
  description: "팀의 모든 파일을 한곳에서 찾고, 열고, 내려받고, 안전하게 나누는 파일 서버",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSerifKr.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
