import { create } from 'zustand'
import { CrawlState, CrawledPage, CrawlProgress, ConversionResult } from '@/types'

const initialProgress: CrawlProgress = {
  status: 'idle',
  currentUrl: '',
  pagesDiscovered: 0,
  pagesProcessed: 0,
  percentage: 0,
  estimatedTimeRemaining: 0,
  startTime: null,
}

export const useCrawlStore = create<CrawlState>((set) => ({
  url: '',
  pages: [],
  progress: initialProgress,
  conversionResults: [],

  setUrl: (url) => set({ url }),

  setPages: (pages) => set({ pages }),

  setProgress: (progress) =>
    set((state) => ({
      progress: { ...state.progress, ...progress },
    })),

  addConversionResult: (result) =>
    set((state) => ({
      conversionResults: [...state.conversionResults, result],
    })),

  togglePageSelection: (url) =>
    set((state) => ({
      pages: state.pages.map((page) =>
        page.url === url ? { ...page, selected: !page.selected } : page
      ),
    })),

  reset: () =>
    set({
      url: '',
      pages: [],
      progress: initialProgress,
      conversionResults: [],
    }),
}))
