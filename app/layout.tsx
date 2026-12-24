import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FileSure demo",
  description: "Assignment by Uttam Jangir",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body>
        <header className="topbar">
          <div className="wrap topbar-in">
            <a href="/" className="brand">
              FILESURE
            </a>
            <span className="demo">Demo · made-up data</span>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
