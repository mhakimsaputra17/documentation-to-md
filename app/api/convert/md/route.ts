import { NextRequest, NextResponse } from 'next/server'
import TurndownService from 'turndown'
import JSZip from 'jszip'
import { enhancePagesWithAI } from '@/lib/ai-service'

export async function POST(req: NextRequest) {
  try {
    const { pages, useAI = false } = await req.json()

    if (!pages || !Array.isArray(pages) || pages.length === 0) {
      return NextResponse.json(
        { error: 'Pages array is required' },
        { status: 400 }
      )
    }

    const turndownService = new TurndownService({
      headingStyle: 'atx',
      codeBlockStyle: 'fenced',
      bulletListMarker: '-',
      hr: '---',
      emDelimiter: '_',
      strongDelimiter: '**',
      linkStyle: 'inlined',
      linkReferenceStyle: 'full',
    })

    // Configure turndown rules for cleaner output
    turndownService.addRule('removeScripts', {
      filter: ['script', 'style', 'nav', 'footer', 'header'],
      replacement: () => '',
    })

    // Remove images
    turndownService.addRule('removeImages', {
      filter: ['img', 'picture', 'figure'],
      replacement: () => '',
    })
    
    turndownService.addRule('removeSvg', {
      filter: (node) => node.nodeName === 'svg',
      replacement: () => '',
    })

    // Keep code blocks clean
    turndownService.addRule('cleanCodeBlocks', {
      filter: ['pre'],
      replacement: (content, node) => {
        const codeElement = node.querySelector('code')
        if (codeElement) {
          const language = codeElement.className.match(/language-(\w+)/)?.[1] || ''
          return `\n\n\`\`\`${language}\n${codeElement.textContent}\n\`\`\`\n\n`
        }
        return `\n\n\`\`\`\n${content}\n\`\`\`\n\n`
      },
    })

    // Better table formatting
    turndownService.keep(['table', 'thead', 'tbody', 'tr', 'th', 'td'])

    const zip = new JSZip()
    
    // Build table of contents
    let tableOfContents = '## 📑 Table of Contents\n\n'
    pages.forEach((page: any, index: number) => {
      const anchor = page.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      tableOfContents += `${index + 1}. [${page.title}](#${anchor})\n`
    })

    // Start combined markdown with frontmatter-style metadata
    let combinedMarkdown = `# 📚 Documentation Bundle\n\n`
    combinedMarkdown += `> **Generated:** ${new Date().toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' })}\n`
    combinedMarkdown += `> **Total Pages:** ${pages.length}\n`
    combinedMarkdown += `> **Source:** ${pages[0]?.url.split('/').slice(0, 3).join('/')}\n\n`
    combinedMarkdown += `---\n\n`
    combinedMarkdown += tableOfContents
    combinedMarkdown += `\n---\n\n`

    // Convert each page to markdown FIRST, then enhance with AI
    const markdownPages = [];
    
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i]
      let markdown = turndownService.turndown(page.content)
      
      // Aggressive cleaning BEFORE AI for optimal token usage
      markdown = markdown
        // Fix spacing
        .replace(/\n{4,}/g, '\n\n\n') // Max 2 blank lines
        .replace(/[ \t]+$/gm, '') // Remove trailing spaces
        .replace(/[ \t]{2,}/g, ' ') // Multiple spaces to single
        .replace(/\n\s*\n\s*\n/g, '\n\n') // Clean multiple blank lines
        // Fix list formatting
        .replace(/^[\s]*[-*+]\s+/gm, '- ') // Normalize list markers
        // Fix code blocks
        .replace(/```\s*\n+/g, '```\n') // Clean code block spacing
        .replace(/\n+\s*```/g, '\n```')
        // Fix headings
        .replace(/^(#{1,6})\s+/gm, '$1 ') // Normalize heading spacing
        .replace(/\n+(#{1,6}\s)/g, '\n\n$1') // Ensure spacing before headings
        // Final cleanup
        .trim()
      
      markdownPages.push({
        ...page,
        markdownContent: markdown
      });
    }
    
    // AI Enhancement (optional) - Process AFTER Turndown conversion
    let processedPages = markdownPages;
    if (useAI) {
      try {
        console.log('🤖 Starting AI enhancement on markdown content...');
        const pagesForAI = markdownPages.map((p: any) => ({
          title: p.title,
          content: p.markdownContent // Use converted markdown, not HTML!
        }));
        
        const enhanced = await enhancePagesWithAI(pagesForAI, 'markdown');
        processedPages = markdownPages.map((p: any, i: number) => ({
          ...p,
          markdownContent: enhanced[i]?.content || p.markdownContent
        }));
        console.log('✅ AI enhancement completed');
      } catch (error) {
        console.error('AI enhancement failed, using original content:', error);
      }
    }

    // Create individual files and build combined markdown
    for (let i = 0; i < processedPages.length; i++) {
      const page = processedPages[i]
      const markdown = page.markdownContent
      
      // Create individual file with better formatting
      const filename = `${String(i + 1).padStart(2, '0')}-${page.title.replace(/[^a-z0-9]/gi, '-').toLowerCase().slice(0, 50)}.md`
      const individualContent = [
        `# ${page.title}`,
        '',
        `> **Source:** [${page.url}](${page.url})`,
        `> **Page:** ${i + 1} of ${processedPages.length}`,
        useAI ? `> **AI Enhanced:** ✨ Yes` : '',
        '',
        '---',
        '',
        markdown,
        '',
        '---',
        '',
        `*Generated from documentation crawler on ${new Date().toLocaleDateString()}*`,
      ].join('\n')
      
      zip.file(filename, individualContent)
      
      // Add to combined markdown with better sectioning
      const anchor = page.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      combinedMarkdown += `\n\n# ${i + 1}. ${page.title} {#${anchor}}\n\n`
      combinedMarkdown += `<details>\n<summary>📄 Page Info</summary>\n\n`
      combinedMarkdown += `- **URL:** [${page.url}](${page.url})\n`
      combinedMarkdown += `- **Page:** ${i + 1} of ${processedPages.length}\n`
      if (useAI) {
        combinedMarkdown += `- **AI Enhanced:** ✨ Yes\n`
      }
      combinedMarkdown += `\n</details>\n\n`
      combinedMarkdown += `${markdown}\n\n`
      combinedMarkdown += `---\n`
    }

    // Add footer to combined markdown
    combinedMarkdown += `\n\n## 📝 Document Information\n\n`
    combinedMarkdown += `- **Total Pages:** ${processedPages.length}\n`
    combinedMarkdown += `- **Generated:** ${new Date().toISOString()}\n`
    combinedMarkdown += `- **Format:** Markdown\n`
    if (useAI) {
      combinedMarkdown += `- **AI Enhanced:** ✨ Yes (GPT-4o-mini)\n`
    }
    combinedMarkdown += `\n*This documentation was automatically generated from web content.*\n`

    // Add combined file
    zip.file('00-COMBINED.md', combinedMarkdown)
    
    // Add README
    const readme = [
      '# 📖 Documentation Bundle',
      '',
      '## Contents',
      '',
      `This archive contains ${processedPages.length} documentation pages converted to Markdown format.`,
      useAI ? '\n**✨ AI Enhanced:** Content has been optimized using GPT-4o-mini for better formatting and readability.' : '',
      '',
      '### Files:',
      '- `00-COMBINED.md` - All pages in a single file with table of contents',
      `- \`01-*.md\` to \`${String(pages.length).padStart(2, '0')}-*.md\` - Individual pages`,
      '',
      '### Navigation:',
      '- Use the table of contents in `00-COMBINED.md` for easy navigation',
      '- Individual files are numbered sequentially',
      '- Each file includes source URL and metadata',
      '',
      `Generated on: ${new Date().toLocaleString()}`,
    ].join('\n')
    
    zip.file('README.md', readme)

    // Generate zip file
    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' })
    const base64Zip = zipBuffer.toString('base64')

    return NextResponse.json({
      success: true,
      filename: 'documentation.zip',
      data: base64Zip,
      pageCount: processedPages.length,
      aiEnhanced: useAI,
    })
  } catch (error) {
    console.error('Markdown conversion error:', error)
    return NextResponse.json(
      { error: 'Failed to convert to Markdown', details: String(error) },
      { status: 500 }
    )
  }
}
