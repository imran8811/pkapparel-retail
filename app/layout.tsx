import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  // Small labels and codes only: not preloaded, so it does not compete with the CSS and main fonts on a slow connection.
  preload: false,
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const indexable = process.env.SITE_INDEXABLE === "true";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PK Apparel | Shop online in Pakistan",
    template: "%s | PK Apparel",
  },
  description:
    "Jeans, denim jackets, shorts, T-shirts, hoodies and polo shirts for men and women, made by PK Apparel in Lahore and delivered across Pakistan.",
  applicationName: "PK Apparel",
  openGraph: {
    type: "website",
    siteName: "PK Apparel",
    locale: "en_PK",
  },
  robots: indexable ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0b132b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
