import ModelClient, { isUnexpected } from "@azure-rest/ai-inference";
import { AzureKeyCredential } from "@azure/core-auth";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";
const ENDPOINT = "https://models.github.ai/inference";
const MODEL = "openai/gpt-4o-mini";

// Token limits for GitHub Models
const MAX_INPUT_TOKENS = 6000; // Conservative limit (8000 max, leaving room for system prompt)
const CHARS_PER_TOKEN = 4; // Rough estimate: 1 token ≈ 4 characters
const MAX_CONTENT_LENGTH = MAX_INPUT_TOKENS * CHARS_PER_TOKEN; // ~24,000 chars

export interface AIEnhanceOptions {
  content: string;
  type: 'markdown' | 'pdf';
  pageTitle?: string;
}

// Smart content truncation
function truncateContent(content: string, maxLength: number): string {
  if (content.length <= maxLength) {
    return content;
  }

  // Try to truncate at paragraph or sentence boundary
  const truncated = content.substring(0, maxLength);
  const lastParagraph = truncated.lastIndexOf('\n\n');
  const lastSentence = truncated.lastIndexOf('. ');
  
  if (lastParagraph > maxLength * 0.8) {
    return truncated.substring(0, lastParagraph) + '\n\n[Content truncated for AI processing]';
  } else if (lastSentence > maxLength * 0.8) {
    return truncated.substring(0, lastSentence + 1) + '\n\n[Content truncated for AI processing]';
  }
  
  return truncated + '\n\n[Content truncated for AI processing]';
}

// Split large content into manageable chunks
function splitIntoChunks(content: string, chunkSize: number): string[] {
  if (content.length <= chunkSize) {
    return [content];
  }

  const chunks: string[] = [];
  const paragraphs = content.split('\n\n');
  let currentChunk = '';

  for (const paragraph of paragraphs) {
    if ((currentChunk + paragraph).length > chunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      currentChunk = paragraph;
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

export async function enhanceWithAI(options: AIEnhanceOptions): Promise<string> {
  if (!GITHUB_TOKEN) {
    console.warn('GITHUB_TOKEN not set, skipping AI enhancement');
    return options.content;
  }

  try {
    // Check content size and decide strategy
    if (options.content.length > MAX_CONTENT_LENGTH * 2) {
      // Content too large, just clean it without AI
      console.warn(`Content too large (${options.content.length} chars), using basic cleaning`);
      return basicClean(options.content, options.type);
    }

    if (options.content.length > MAX_CONTENT_LENGTH) {
      // Content large but manageable - process in chunks
      return await enhanceInChunks(options);
    }

    // Content is small enough - process normally
    return await enhanceSingleRequest(options);
  } catch (error) {
    console.error('AI enhancement error:', error);
    return options.content;
  }
}

// Process content in a single request
async function enhanceSingleRequest(options: AIEnhanceOptions): Promise<string> {
  const client = ModelClient(ENDPOINT, new AzureKeyCredential(GITHUB_TOKEN));

  const systemPrompt = options.type === 'markdown' 
    ? getMarkdownSystemPrompt()
    : getPDFSystemPrompt();

  const userPrompt = options.type === 'markdown'
    ? `Transform this documentation into well-structured markdown:\n\n${options.content}`
    : `Optimize this text for professional PDF output:\n\n${options.content}`;

  const response = await client.path("/chat/completions").post({
    body: {
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      model: MODEL,
      temperature: 0.2, // Lower = more consistent formatting
      max_tokens: 4000,
    }
  });

  if (isUnexpected(response)) {
    console.error('AI enhancement failed:', response.body.error);
    return options.content;
  }

  return response.body.choices[0].message.content || options.content;
}

// Process large content in chunks
async function enhanceInChunks(options: AIEnhanceOptions): Promise<string> {
  const chunks = splitIntoChunks(options.content, MAX_CONTENT_LENGTH);
  console.log(`Processing ${chunks.length} chunks for: ${options.pageTitle || 'page'}`);
  
  const enhancedChunks: string[] = [];

  for (let i = 0; i < chunks.length; i++) {
    try {
      const chunkOptions = {
        ...options,
        content: chunks[i]
      };
      
      const enhanced = await enhanceSingleRequest(chunkOptions);
      enhancedChunks.push(enhanced);
      
      // Small delay between chunks to avoid rate limits
      if (i < chunks.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    } catch (error) {
      console.error(`Chunk ${i + 1} failed, using original:`, error);
      enhancedChunks.push(chunks[i]);
    }
  }

  return enhancedChunks.join('\n\n');
}

// Basic cleaning without AI (fallback for very large content)
function basicClean(content: string, type: 'markdown' | 'pdf'): string {
  let cleaned = content;
  
  if (type === 'pdf') {
    // Aggressive whitespace removal for PDF
    cleaned = cleaned
      .replace(/\n{3,}/g, '\n\n') // Max 1 blank line
      .replace(/[ \t]+/g, ' ') // Multiple spaces to single
      .replace(/^\s+|\s+$/gm, '') // Trim each line
      .replace(/\s*\n\s*/g, '\n') // Remove spaces around newlines
      .trim();
  } else {
    // Markdown cleanup - preserve some formatting
    cleaned = cleaned
      .replace(/\n{4,}/g, '\n\n\n') // Max 2 blank lines
      .replace(/[ \t]+$/gm, '') // Remove trailing spaces
      .replace(/[ \t]{2,}/g, ' ') // Multiple spaces to single (not in code)
      .trim();
  }
  
  return cleaned;
}

function getMarkdownSystemPrompt(): string {
  return `Expert markdown formatter. Optimize documentation structure:

FORMATTING RULES:
1. Hierarchy: Use proper H1>H2>H3 progression
2. Code blocks: Always add language tags (\`\`\`javascript, \`\`\`python, etc)
3. Lists: Consistent dash (-) markers, proper indentation
4. Tables: Keep aligned and formatted
5. Links: Preserve all URLs exactly
6. Spacing: 
   - Single blank line between paragraphs
   - Double blank line before major sections
   - No trailing spaces
7. Remove: Duplicates, navigation text, footer content

KEEP: All technical content, code examples, API references, links

Output clean markdown ONLY.`;
}

function getPDFSystemPrompt(): string {
  return `Expert PDF text optimizer. Create print-ready documentation:

FORMATTING RULES:
1. Headings: 
   - H1 for main titles (# Title)
   - H2 for sections (## Section)
   - H3 for subsections (### Subsection)
2. Paragraphs: Single space between words, proper sentence flow
3. Lists: One item per line, bullet marker (•)
4. Code: Mark with \`\`\` for visual distinction
5. Spacing:
   - Single blank line between paragraphs
   - Single blank line after headings
   - No multiple spaces
   - No trailing whitespace
6. Remove: HTML tags, navigation, footer, excessive breaks

KEEP: All technical content, maintain reading flow

Output clean text ONLY.`;
}

// Batch processing for multiple pages - PROCESS ONE BY ONE
export async function enhancePagesWithAI(
  pages: Array<{ title: string; content: string }>,
  type: 'markdown' | 'pdf',
  onProgress?: (current: number, total: number, pageTitle: string) => void
): Promise<Array<{ title: string; content: string }>> {
  if (!GITHUB_TOKEN) {
    console.log('No GITHUB_TOKEN, skipping AI enhancement');
    return pages;
  }

  const enhanced = [];
  let successCount = 0;
  let failCount = 0;
  
  console.log(`\n🤖 Starting AI enhancement for ${pages.length} pages...`);
  
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const startTime = Date.now();
    
    if (onProgress) {
      onProgress(i + 1, pages.length, page.title);
    }

    console.log(`\n📄 [${i + 1}/${pages.length}] Processing: ${page.title}`);
    console.log(`   Content size: ${page.content.length} chars`);

    try {
      const enhancedContent = await enhanceWithAI({
        content: page.content,
        type,
        pageTitle: page.title
      });

      const duration = Date.now() - startTime;
      console.log(`   ✅ Success in ${duration}ms`);
      successCount++;

      enhanced.push({
        title: page.title,
        content: enhancedContent
      });
    } catch (error: any) {
      const duration = Date.now() - startTime;
      console.error(`   ❌ Failed in ${duration}ms:`, error.message || error);
      failCount++;
      
      // Use original content on failure
      enhanced.push({
        title: page.title,
        content: page.content
      });
    }

    // Rate limiting: delay between requests
    if (i < pages.length - 1) {
      const delay = 300; // 300ms between pages
      console.log(`   ⏱️  Waiting ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  console.log(`\n✨ AI Enhancement Complete:`);
  console.log(`   ✅ Success: ${successCount}/${pages.length}`);
  console.log(`   ❌ Failed: ${failCount}/${pages.length}`);
  
  return enhanced;
}
