import type { Metadata } from "next";
import Script from "next/script";
import { Provider } from "~/components/provider";
import { fontVariables } from "~/lib/fonts";
import { appDescription, appName } from "~/lib/shared";
import "./global.css";

const origin = process.env.DOCS_ORIGIN ?? "http://localhost:3575";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: { default: appName, template: `%s | ${appName}` },
  description: appDescription,
};

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <Provider>{children}</Provider>
        <Script src="/visits.js" />
      </body>
    </html>
  );
}
