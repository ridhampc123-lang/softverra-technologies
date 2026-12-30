import type { Metadata } from "next";
import "./globals.css";
import { siteMetadata } from "@/config/metadata";
import { Providers } from "@/providers/providers";
import { SeoSchema } from "@/components/layout/seo-schema";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";

export const metadata: Metadata = siteMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="antialiased w-full overflow-x-clip"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap"
        />
      </head>
      <body
        className="min-h-screen w-full flex flex-col bg-background text-foreground overflow-x-clip font-sans tracking-tight"
        suppressHydrationWarning
      >
        <SeoSchema />
        <GoogleAnalytics />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}