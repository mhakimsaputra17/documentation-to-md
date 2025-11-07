export interface CrawledPage {
  url: string
  title: string
  content: string
  selected?: boolean
}

export interface CrawlProgress {
  status: 'idle' | 'crawling' | 'completed' | 'error'
  currentUrl: string
  pagesDiscovered: number
  pagesProcessed: number
  percentage: number
  estimatedTimeRemaining: number
  startTime: number | null
  error?: string
}

export interface ConversionResult {
  type: 'markdown' | 'pdf'
  downloadUrl: string
  filename: string
}

export interface CrawlState {
  url: string
  pages: CrawledPage[]
  progress: CrawlProgress
  conversionResults: ConversionResult[]
  setUrl: (url: string) => void
  setPages: (pages: CrawledPage[]) => void
  setProgress: (progress: Partial<CrawlProgress>) => void
  addConversionResult: (result: ConversionResult) => void
  togglePageSelection: (url: string) => void
  reset: () => void
}
