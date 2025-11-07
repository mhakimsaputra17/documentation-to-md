import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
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
  metadataBase: new URL('https://docs.mhakimsaputra.me'),
  title: {
    default: "Docs2MD - AI-Powered Documentation Converter for Vibe Coding",
    template: "%s | Docs2MD"
  },
  description: "Convert any documentation website into AI-friendly Markdown or PDF files. Perfect for vibe coding with AI assistants (ChatGPT, Claude, Copilot). Eliminate hallucinations by feeding accurate documentation context. Enhanced with GPT-4o-mini for optimal formatting.",
  keywords: [
    "documentation converter",
    "markdown converter",
    "pdf converter",
    "ai vibe coding",
    "chatgpt documentation",
    "claude ai context",
    "github copilot",
    "documentation scraper",
    "web to markdown",
    "docs to pdf",
    "ai assistant context",
    "eliminate ai hallucination",
    "developer tools",
    "documentation tools",
    "gpt-4o-mini",
    "ai-powered converter"
  ],
  authors: [{ name: "Docs2MD Team" }],
  creator: "Docs2MD",
  publisher: "Docs2MD",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://docs.mhakimsaputra.me",
    title: "Docs2MD - AI-Powered Documentation Converter for Vibe Coding",
    description: "Convert documentation websites into AI-friendly Markdown/PDF files. Perfect for feeding context to ChatGPT, Claude, and Copilot. Eliminate hallucinations with accurate documentation.",
    siteName: "Docs2MD",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Docs2MD - Documentation Converter for AI Vibe Coding",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Docs2MD - AI-Powered Documentation Converter",
    description: "Convert docs to Markdown/PDF for AI assistants. Perfect for vibe coding with ChatGPT, Claude & Copilot. No more hallucinations!",
    images: ["/og-image.png"],
    creator: "@docs2md",
  },
  alternates: {
    canonical: "https://docs.mhakimsaputra.me",
  },
  category: "Developer Tools",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#6366f1" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "Docs2MD",
              "applicationCategory": "DeveloperApplication",
              "description": "Convert documentation websites into AI-friendly Markdown/PDF files for vibe coding with ChatGPT, Claude, and Copilot.",
              "url": "https://docs.mhakimsaputra.me",
              "operatingSystem": "Web Browser",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              }
            })
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
