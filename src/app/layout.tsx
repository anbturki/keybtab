import type { Metadata } from "next";
import { Noto_Sans_Arabic } from "next/font/google";
import { PageLook } from "@/components/settings/page-look";
import { LOOK_SCRIPT } from "@/lib/settings/look";
import "./globals.css";

const notoSansArabic = Noto_Sans_Arabic({
  variable: "--font-sans",
  subsets: ["arabic", "latin"],
});

// The name, address and description come from the site's settings, so
// "keybtab build" writes those tags into the finished pages.
export const metadata: Metadata = { formatDetection: { telephone: false } };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${notoSansArabic.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script src="/settings.js" />
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: our own constant script, with no outside input
          dangerouslySetInnerHTML={{ __html: LOOK_SCRIPT }}
        />
      </head>
      <body className="flex h-full flex-col">
        <PageLook />
        {children}
      </body>
    </html>
  );
}
