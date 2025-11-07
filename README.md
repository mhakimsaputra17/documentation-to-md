# Docs2MD - AI-Powered Documentation Converter

> **Transform any documentation website into AI-friendly Markdown or PDF files for seamless vibe coding** 🎯

## 💡 Why Docs2MD?

When coding with AI assistants (ChatGPT, Claude, GitHub Copilot), providing accurate documentation context is crucial to avoid hallucinations and get precise answers. Docs2MD solves this by:

1. **📚 Converting entire documentation sites** into clean, structured Markdown or PDF files
2. **🤖 AI Enhancement** with GPT-4o-mini to optimize formatting for better AI comprehension
3. **⚡ Instant Context Feeding** - Simply paste the converted docs into your AI chat for accurate, context-aware responses
4. **🎯 Eliminate Hallucinations** - Give your AI the exact documentation it needs
5. **💰 Cost-Effective** - Only ~$0.0001 per page with AI enhancement

### Perfect For:
- **Vibe Coding Sessions** - Feed framework docs to ChatGPT/Claude for accurate code generation
- **Learning New Technologies** - Convert official docs for offline reading and AI assistance
- **Code Reviews** - Share API documentation context with AI reviewers
- **Team Onboarding** - Package project documentation for AI-assisted learning
- **Research & Development** - Compile technical specifications for AI analysis

## 🚀 Features

- **URL Input & Validation**: Enter any documentation URL and validate format
- **Automatic Crawling**: Simple fetch-based crawler to discover documentation pages
- **Smart Content Extraction**: Extracts readable content from documentation sites
- **🤖 AI Enhancement (Optional)**: Powered by GitHub Models (GPT-4o-mini)
  - Smart heading hierarchy optimization
  - Clean formatting & proper spacing
  - Improved code blocks with language detection
  - Better list structure and readability
  - Duplicate content removal
  - Cost-effective: ~$0.0002 per page
- **Dual Format Export**:
  - Markdown: Download as .zip with individual .md files + combined file + README
  - PDF: Clean, formatted PDF with proper typography
- **Beautiful UI**: Modern design with Tailwind CSS v4 and Shadcn UI
- **Smooth Animations**: Powered by Framer Motion
- **Page Selection**: Choose which pages to include in conversion
- **Real-time Progress**: Track crawling progress in real-time

## 🛠️ Tech Stack

- **Framework**: Next.js 16 with App Router & Turbopack
- **Runtime**: Bun
- **UI Components**: Shadcn UI + Radix UI primitives
- **Styling**: Tailwind CSS v4
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Web Crawling**: Custom fetch-based crawler + Cheerio
- **Markdown Conversion**: Turndown
- **PDF Generation**: pdf-lib
- **AI Enhancement**: Azure AI Inference SDK (GitHub Models)
  - Model: GPT-4o-mini
  - Provider: GitHub Models API

## 📦 Installation

```bash
# Install dependencies with Bun
bun install

# Copy environment variables (optional - for AI enhancement)
cp .env.example .env
```

### Environment Setup (Optional)

To enable AI enhancement feature:

1. Get your GitHub token from: https://github.com/settings/tokens
2. Required permissions: `models:read`
3. Add to `.env` file:
```env
GITHUB_TOKEN=your_github_token_here
```

**Note**: AI enhancement is optional. The app works perfectly without it!

## 🚀 Getting Started

First, run the development server:

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📁 Project Structure

```
documentation-to-md/
├── app/
│   ├── api/
│   │   ├── crawl/
│   │   │   └── route.ts          # Crawling API endpoint
│   │   └── convert/
│   │       ├── md/
│   │       │   └── route.ts      # Markdown conversion API
│   │       └── pdf/
│   │           └── route.ts      # PDF conversion API
│   ├── progress/
│   │   └── page.tsx              # Crawling progress page
│   ├── result/
│   │   └── page.tsx              # Conversion result page
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Landing page
├── components/
│   └── ui/                       # Shadcn UI components
├── lib/
│   ├── ai-service.ts             # AI enhancement service
│   ├── config.ts                 # Configuration
│   └── utils.ts                  # Utility functions
├── stores/
│   └── useCrawlStore.ts         # Zustand store
├── types/
│   └── index.ts                  # TypeScript types
└── outputs/                      # Generated files
```

## 🎯 How to Use

1. **Enter URL**: Input the documentation website URL (e.g., `https://nextjs.org/docs`)
2. **Start Crawling**: Click "Start Crawling" to begin discovering pages
3. **Monitor Progress**: Watch real-time progress as pages are discovered
4. **Select Pages**: Choose which pages to include in the conversion
5. **Enable AI (Optional)**: Toggle AI enhancement for better formatting
   - Optimizes structure and readability
   - Costs ~$0.0002 per page with GPT-4o-mini
   - Requires GitHub token in `.env`
6. **Convert to Markdown**: Download as .zip with:
   - Individual .md files for each page
   - Combined file with table of contents
   - README with bundle information
7. **Convert to PDF**: Download clean, formatted PDF file

## 🧪 Tested Documentation Sites

- Material-UI: `https://mui.com/material-ui/getting-started/`
- Next.js: `https://nextjs.org/docs`
- Tailwind CSS: `https://tailwindcss.com/docs`

## 🤖 AI Enhancement Details

### How It Works

The AI enhancement feature uses GitHub Models (GPT-4o-mini) to intelligently improve your documentation output:

**For Markdown:**
- Fixes heading hierarchy (H1 → H2 → H3 progression)
- Adds missing language tags to code blocks
- Improves list formatting and structure
- Removes duplicate content
- Optimizes spacing and readability
- Preserves all original links and technical content

**For PDF:**
- Cleans excessive whitespace
- Optimizes paragraph structure
- Removes HTML artifacts and navigation elements
- Ensures proper text flow
- Maintains heading hierarchy

### Cost Analysis

- **Model**: GPT-4o-mini (GitHub Models)
- **Input**: ~$0.15 per 1M tokens
- **Output**: ~$0.60 per 1M tokens
- **Average page**: ~1,000 tokens
- **Est. cost per page**: ~$0.0002 (very affordable!)
- **Example**: 50 pages ≈ $0.01

### Privacy & Security

- Your GitHub token stays in your `.env` file (never exposed)
- Content is sent to GitHub Models API (Microsoft service)
- No data is stored or logged by the AI service
- Optional feature - works perfectly without it

### Rate Limits

- **Free Tier**: GitHub Models has rate limits
- **Solution**: Built-in 100ms delay between requests
- **Paid Usage**: Enable billing for higher limits

## 👨‍💻 Author

**Muhammad Hakim Saputra**  
Full Stack Engineer @ Indico (Telkomsel Group)

## 📄 License

MIT License

---

Built with ❤️ using Next.js, Bun, and modern web technologies.

