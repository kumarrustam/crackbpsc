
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
  title: "CrackBPSC - हर टेस्ट में एक कदम जीत के करीब",
  description: "BPSC, TRE 4.0, SSC, Railway, Banking, UPSC और सभी प्रतियोगी परीक्षाओं (All Exams) की संपूर्ण तैयारी",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="hi"
      className={`${geistSans.variable} ${geistMono.variable} overflow-y-auto overflow-x-hidden scroll-smooth antialiased`}
    >
      <head>        
<script src={["https:", "//" + ["checkout", "razorpay", "com"].join(".") + "/v1/checkout.js"].join("")} async />
      </head>
      <body className="min-h-screen w-full overflow-y-auto overflow-x-hidden pb-24 bg-slate-50">
        {children}
      </body>
    </html>
  );
}

