import { NextRequest, NextResponse } from 'next/server'
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import TurndownService from 'turndown'
import * as cheerio from 'cheerio'
import type { AnyNode } from 'domhandler'
import { enhancePagesWithAI } from '@/lib/ai-service'

export const maxDuration = 300 // 5 minutes timeout

interface TextBlock {
  text: string
  type: 'heading1' | 'heading2' | 'heading3' | 'paragraph' | 'code' | 'list'
  level?: number
}

function extractTextBlocks(html: string): TextBlock[] {
  const $ = cheerio.load(html)
  const blocks: TextBlock[] = []

  // Remove unwanted elements
  $('script, style, nav, footer, header, .header, .footer, .navigation, img, picture, svg, figure, video, iframe').remove()

  // Process content
  const processNode = (element: AnyNode) => {
    if (element.type !== 'tag') return
    
    const $el = $(element)
    const tagName = element.name?.toLowerCase()

    if (tagName === 'h1') {
      blocks.push({ text: $el.text().trim(), type: 'heading1' })
    } else if (tagName === 'h2') {
      blocks.push({ text: $el.text().trim(), type: 'heading2' })
    } else if (tagName === 'h3' || tagName === 'h4') {
      blocks.push({ text: $el.text().trim(), type: 'heading3' })
    } else if (tagName === 'p') {
      const text = $el.text().trim()
      if (text) blocks.push({ text, type: 'paragraph' })
    } else if (tagName === 'pre' || tagName === 'code') {
      const text = $el.text().trim()
      if (text) blocks.push({ text, type: 'code' })
    } else if (tagName === 'li') {
      const text = $el.text().trim()
      if (text) blocks.push({ text: '• ' + text, type: 'list' })
    } else if (tagName === 'ul' || tagName === 'ol') {
      $el.find('> li').each((_, li) => {
        const text = $(li).text().trim()
        if (text) blocks.push({ text: '• ' + text, type: 'list' })
      })
    } else {
      // For other elements, recursively process children
      $el.children().each((_, child) => {
        processNode(child)
      })
      
      // If no children, get text content
      if ($el.children().length === 0) {
        const text = $el.text().trim()
        if (text && element.type === 'tag' && !['script', 'style'].includes(element.name || '')) {
          blocks.push({ text, type: 'paragraph' })
        }
      }
    }
  }

  // Start processing from body or main content
  const mainContent = $('main, article, .content, body').first()
  mainContent.children().each((_, child) => {
    processNode(child)
  })

  return blocks
}

// Parse plain text back to blocks (for AI-enhanced content)
function parseTextToBlocks(text: string): TextBlock[] {
  const lines = text.split('\n');
  const blocks: TextBlock[] = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    // Detect block type based on content
    if (trimmed.startsWith('# ')) {
      blocks.push({ text: trimmed.substring(2), type: 'heading1' });
    } else if (trimmed.startsWith('## ')) {
      blocks.push({ text: trimmed.substring(3), type: 'heading2' });
    } else if (trimmed.startsWith('### ')) {
      blocks.push({ text: trimmed.substring(4), type: 'heading3' });
    } else if (trimmed.startsWith('```') || trimmed.includes('function') || trimmed.includes('const ')) {
      blocks.push({ text: trimmed, type: 'code' });
    } else if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      blocks.push({ text: trimmed.substring(2), type: 'list' });
    } else {
      blocks.push({ text: trimmed, type: 'paragraph' });
    }
  }
  
  return blocks;
}

function wrapText(text: string, maxWidth: number, font: any, fontSize: number): string[] {
  // Clean text from special characters that pdf-lib can't handle
  const cleanedText = text
    .replace(/[\n\r\t]/g, ' ')  // Replace newlines and tabs with spaces
    .replace(/[^\x20-\x7E]/g, '') // Remove non-printable ASCII characters
    .replace(/\s+/g, ' ')  // Replace multiple spaces with single space
    .trim()

  const words = cleanedText.split(' ')
  const lines: string[] = []
  let currentLine = ''

  for (const word of words) {
    if (!word) continue // Skip empty words
    
    const testLine = currentLine + (currentLine ? ' ' : '') + word
    
    try {
      const width = font.widthOfTextAtSize(testLine, fontSize)

      if (width > maxWidth && currentLine) {
        lines.push(currentLine)
        currentLine = word
      } else {
        currentLine = testLine
      }
    } catch (error) {
      // If there's an encoding error, skip this word
      console.warn('Error encoding word:', word, error)
      continue
    }
  }

  if (currentLine) {
    lines.push(currentLine)
  }

  return lines
}

export async function POST(req: NextRequest) {
  try {
    const { pages, useAI = false } = await req.json()

    if (!pages || !Array.isArray(pages) || pages.length === 0) {
      return NextResponse.json(
        { error: 'Pages array is required' },
        { status: 400 }
      )
    }

    // Extract text blocks from HTML FIRST
    const textPages = pages.map((page: any) => {
      const blocks = extractTextBlocks(page.content);
      const textContent = blocks.map(b => b.text).join('\n\n');
      
      // Clean excessive whitespace
      const cleaned = textContent
        .replace(/\n{3,}/g, '\n\n') // Max 1 blank line
        .replace(/[ \t]+/g, ' ') // Multiple spaces to single
        .replace(/^\s+|\s+$/gm, '') // Trim each line
        .trim();
      
      return {
        ...page,
        textContent: cleaned,
        blocks: blocks
      };
    });

    // AI Enhancement for PDF (optional) - Process text, not HTML
    let processedPages = textPages;
    if (useAI) {
      try {
        console.log('🤖 Starting AI enhancement for PDF text...');
        const pagesForAI = textPages.map((p: any) => ({
          title: p.title,
          content: p.textContent // Use extracted text, not HTML!
        }));
        
        const enhanced = await enhancePagesWithAI(pagesForAI, 'pdf');
        processedPages = textPages.map((p: any, i: number) => {
          // Re-extract blocks from enhanced content
          const enhancedText = enhanced[i]?.content || p.textContent;
          return {
            ...p,
            textContent: enhancedText,
            blocks: parseTextToBlocks(enhancedText) // Convert back to blocks
          };
        });
        console.log('✅ AI enhancement for PDF completed');
      } catch (error) {
        console.error('AI enhancement failed for PDF, using original content:', error);
      }
    }

    // Create PDF document
    const pdfDoc = await PDFDocument.create()
    
    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica)
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
    const codeFont = await pdfDoc.embedFont(StandardFonts.Courier)

    for (const pageData of processedPages) {
      // Add new page
      let page = pdfDoc.addPage()
      let { width, height } = page.getSize()
      const margin = 60
      const maxWidth = width - (margin * 2)
      let yPosition = height - margin

      // Draw page title (header)
      const titleLines = wrapText(pageData.title, maxWidth, boldFont, 20)
      for (const line of titleLines) {
        if (yPosition < margin + 20) {
          page = pdfDoc.addPage()
          yPosition = page.getSize().height - margin
        }
        
        page.drawText(line, {
          x: margin,
          y: yPosition,
          size: 20,
          font: boldFont,
          color: rgb(0.1, 0.1, 0.1),
        })
        yPosition -= 28
      }

      // Draw URL
      const urlSize = 9
      page.drawText(pageData.url, {
        x: margin,
        y: yPosition,
        size: urlSize,
        font: regularFont,
        color: rgb(0.4, 0.4, 0.7),
      })
      yPosition -= 20

      // Draw separator line
      page.drawLine({
        start: { x: margin, y: yPosition },
        end: { x: width - margin, y: yPosition },
        thickness: 1.5,
        color: rgb(0.2, 0.4, 0.8),
      })
      yPosition -= 30

      // Use pre-processed blocks (already enhanced by AI if enabled)
      const blocks = pageData.blocks || []

      for (const block of blocks) {
        if (!block.text) continue

        // Clean block text from special characters (extra safety)
        const cleanText = block.text
          .replace(/[\n\r\t]/g, ' ')
          .replace(/[^\x20-\x7E]/g, '')
          .replace(/\s+/g, ' ')
          .trim()

        if (!cleanText) continue

        let fontSize = 11
        let font = regularFont
        let lineHeight = 16
        let spaceBefore = 8
        let spaceAfter = 4
        let color = rgb(0.2, 0.2, 0.2)

        switch (block.type) {
          case 'heading1':
            fontSize = 18
            font = boldFont
            lineHeight = 24
            spaceBefore = 20
            spaceAfter = 12
            color = rgb(0, 0, 0)
            break
          case 'heading2':
            fontSize = 15
            font = boldFont
            lineHeight = 20
            spaceBefore = 16
            spaceAfter = 10
            color = rgb(0.1, 0.1, 0.1)
            break
          case 'heading3':
            fontSize = 13
            font = boldFont
            lineHeight = 18
            spaceBefore = 12
            spaceAfter = 8
            color = rgb(0.15, 0.15, 0.15)
            break
          case 'code':
            fontSize = 9
            font = codeFont
            lineHeight = 14
            spaceBefore = 8
            spaceAfter = 8
            color = rgb(0.3, 0.1, 0.5)
            break
          case 'list':
            fontSize = 11
            font = regularFont
            lineHeight = 16
            spaceBefore = 4
            spaceAfter = 2
            break
          case 'paragraph':
            fontSize = 11
            font = regularFont
            lineHeight = 16
            spaceBefore = 6
            spaceAfter = 6
            break
        }

        yPosition -= spaceBefore

        // Wrap and draw text
        const lines = wrapText(cleanText, maxWidth, font, fontSize)
        
        for (const line of lines) {
          // Check if we need a new page
          if (yPosition < margin + 40) {
            page = pdfDoc.addPage()
            yPosition = page.getSize().height - margin
          }

          // Draw background for code blocks
          if (block.type === 'code') {
            page.drawRectangle({
              x: margin - 5,
              y: yPosition - 3,
              width: maxWidth + 10,
              height: lineHeight,
              color: rgb(0.95, 0.95, 0.95),
            })
          }

          page.drawText(line, {
            x: margin + (block.type === 'list' ? 10 : 0),
            y: yPosition,
            size: fontSize,
            font: font,
            color: color,
            maxWidth: maxWidth,
          })
          
          yPosition -= lineHeight
        }

        yPosition -= spaceAfter
      }

      // Add some spacing before next page
      yPosition -= 20
    }

    // Add page numbers
    const totalPages = pdfDoc.getPageCount()
    for (let i = 0; i < totalPages; i++) {
      const page = pdfDoc.getPage(i)
      const { width, height } = page.getSize()
      
      page.drawText(`${i + 1} / ${totalPages}`, {
        x: width / 2 - 20,
        y: 30,
        size: 9,
        font: regularFont,
        color: rgb(0.5, 0.5, 0.5),
      })
    }

    // Save PDF
    const pdfBytes = await pdfDoc.save()
    const base64Pdf = Buffer.from(pdfBytes).toString('base64')

    return NextResponse.json({
      success: true,
      filename: 'documentation.pdf',
      data: base64Pdf,
      pageCount: pages.length,
      type: 'pdf',
    })
  } catch (error) {
    console.error('PDF conversion error:', error)
    return NextResponse.json(
      { error: 'Failed to convert to PDF', details: String(error) },
      { status: 500 }
    )
  }
}
