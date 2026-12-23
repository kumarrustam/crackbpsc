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
  title: "CRACKBPSC - हर टेस्ट में एक कदम जीत के करीब",
  description: "BPSC, TRE 4.0, SSC, Railway, Banking, UPSC और सभी प्रतियोगी परीक्षाओं (All Exams) के लिए द्विभाषी मॉक टेस्ट प्लेटफॉर्म",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-512.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="hi"
      className={`${geistSans.variable} ${geistMono.variable} overflow-y-auto overflow-x-hidden`}
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0f172a" />
        <script src={["https:", "//" + ["checkout", "razorpay", "com"].join("."), "/v1/checkout.js"].join("")}></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `if ('serviceWorker' in navigator) { window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js')); }`,
          }}
        />
      </head>
      <body className="min-h-screen w-full overflow-y-auto overflow-x-hidden pb-24 bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}

