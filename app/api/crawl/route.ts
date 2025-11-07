import { NextRequest, NextResponse } from 'next/server'
import * as cheerio from 'cheerio'

export const maxDuration = 300 // 5 minutes timeout
export const dynamic = 'force-dynamic'

interface CrawledPage {
  url: string
  title: string
  content: string
}

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json()

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      )
    }

    // Validate URL
    let baseUrl: URL
    try {
      baseUrl = new URL(url)
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      )
    }

    const pages: CrawledPage[] = []
    const visitedUrls = new Set<string>()
    const toVisit: string[] = [url]
    const maxPages = 50 // Limit untuk demo

    // Simple crawler using fetch
    while (toVisit.length > 0 && pages.length < maxPages) {
      const currentUrl = toVisit.shift()!
      
      if (visitedUrls.has(currentUrl)) continue
      visitedUrls.add(currentUrl)

      try {
        const response = await fetch(currentUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; Docs2MD/1.0)',
          },
        })

        if (!response.ok) continue

        const html = await response.text()
        const $ = cheerio.load(html)

        // Extract title
        const title = $('title').text() || $('h1').first().text() || 'Untitled'

        // Extract main content
        const contentSelectors = [
          'main',
          'article',
          '.markdown-body',
          '.documentation',
          '#content',
          '[role="main"]',
          '.content',
        ]

        let content = ''
        for (const selector of contentSelectors) {
          const element = $(selector)
          if (element.length) {
            content = element.html() || ''
            break
          }
        }

        if (!content) {
          content = $('body').html() || ''
        }

        pages.push({
          url: currentUrl,
          title: title.trim(),
          content: content,
        })

        // Find links to other documentation pages
        $('a').each((_, element) => {
          const href = $(element).attr('href')
          if (!href) return

          try {
            const absoluteUrl = new URL(href, currentUrl)
            const urlString = absoluteUrl.href.split('#')[0] // Remove hash

            // Only crawl same domain and path
            if (
              absoluteUrl.origin === baseUrl.origin &&
              urlString.startsWith(baseUrl.href.split('#')[0]) &&
              !visitedUrls.has(urlString) &&
              !toVisit.includes(urlString) &&
              !/\.(jpg|jpeg|png|gif|svg|pdf|zip|css|js)$/i.test(urlString)
            ) {
              toVisit.push(urlString)
            }
          } catch {
            // Invalid URL, skip
          }
        })
      } catch (error) {
        console.error(`Error crawling ${currentUrl}:`, error)
        continue
      }
    }

    return NextResponse.json({
      success: true,
      pages,
      count: pages.length,
    })
  } catch (error) {
    console.error('Crawl error:', error)
    return NextResponse.json(
      { error: 'Failed to crawl documentation', details: String(error) },
      { status: 500 }
    )
  }
}
