import type { Metadata } from "next";
import localFont from "next/font/local";
import { SiteHeader } from "@/app/_site/site-header";
import "@/app/globals.css";

const geist = localFont({
  src: [
    { path: "../public/fonts/geist-latin.woff2", weight: "100 900" },
    { path: "../public/fonts/geist-latin-ext.woff2", weight: "100 900" },
  ],
  display: "swap",
  variable: "--font-geist",
});

const geistMono = localFont({
  src: "../public/fonts/geist-mono-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-geist-mono",
});

const pixelify = localFont({
  src: "../public/fonts/pixelify-sans.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-pixelify",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://consort.naybe-design.workers.dev"),
  title: {
    default: "Consort — components that play well together",
    template: "%s · Consort",
  },
  description:
    "Open-source React components with motion, polish and taste, for you and your agents.",
};

// Sets `.dark` before first paint: from the theme chosen with the toggle (in development), or
// else from the system preference, which it then follows live.
const themeScript = `(function(){var k="consort-theme",m=window.matchMedia("(prefers-color-scheme: dark)");function c(){try{return localStorage.getItem(k)}catch(e){return null}}function a(){var t=c();document.documentElement.classList.toggle("dark",t?t==="dark":m.matches)}a();m.addEventListener("change",a)})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable} ${pixelify.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
