export const siteConfig = {
  name: "Docs2MD/PDF Converter",
  description: "Convert documentation websites into Markdown and PDF files",
  url: "https://docs2md.vercel.app",
  author: {
    name: "Muhammad Hakim Saputra",
    title: "Full Stack Engineer @ Indico (Telkomsel Group)",
  },
  links: {
    github: "https://github.com/yourusername/documentation-to-md",
  },
  features: [
    "Automatic documentation crawling",
    "Convert to Markdown or PDF",
    "Beautiful, modern UI",
    "Real-time progress tracking",
    "Selective page conversion",
  ],
  maxCrawlPages: 100,
  maxConcurrency: 5,
  defaultTimeout: 300000, // 5 minutes
}

export type SiteConfig = typeof siteConfig
