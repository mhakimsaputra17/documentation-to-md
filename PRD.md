# 🧩 Project Requirements Document (PRD)

## 🏷️ Project Name

**Docs2MD/PDF Converter** — A web-based tool to convert documentation websites into `.md` (Markdown) and `.pdf` files.

---

## 🎯 Objective

Build a **Next.js web app (with Bun runtime)** that allows users to input a documentation URL (e.g., `https://mui.com/material-ui/getting-started/`), automatically crawl all related documentation routes using **Crawlee**, extract readable content, and convert it to downloadable `.md` and `.pdf` formats using **Turndown** and **Puppeteer**.

The app will have a clean UI built with **Tailwind CSS**, **Shadcn UI**, and animations using **Framer Motion** and **GSAP**.

---

## 💡 Key Features

### 1. URL Input & Validation

* User enters a documentation root URL.
* System validates format and reachability.
* Support `https://` and `http://` URLs.

### 2. Documentation Crawling (via Crawlee)

* Use Crawlee to discover all internal documentation pages.
* Limit crawling to the same domain/subpath (e.g., `/material-ui/`).
* Display progress (number of pages discovered).
* Store results in temporary storage (Zustand state).

### 3. Content Extraction

* For each route discovered:

  * Fetch HTML.
  * Extract readable content using DOM parsing (`Cheerio` or built-in Crawlee tools).

### 4. Conversion Engine

#### a. HTML → Markdown

* Use **TurndownService** to convert cleaned HTML into `.md`.
* Combine all pages into a structured Markdown bundle.

#### b. HTML → PDF

* Use **Puppeteer** to render pages and export as styled `.pdf`.
* Option to download single PDF (merged) or individual per page.

### 5. Result Management

* List crawled pages with checkboxes for selection.
* Button: `Convert to Markdown` or `Convert to PDF`.
* Allow user to preview Markdown before downloading.

### 6. Animation & UI/UX

* **Framer Motion** for smooth transitions between steps.
* **GSAP** for content reveal animations.
* **Shadcn UI** components (Card, Button, Progress, Tabs, Dialog).
* **Tailwind CSS** for responsive styling.

### 7. State Management (Zustand)

* Manage crawling progress, extracted data, and conversion results.
* Persist state in session (client-only, no DB required for MVP).

---

## 🧱 Tech Stack

| Layer        | Technology                   | Purpose                               |
| ------------ | ---------------------------- | ------------------------------------- |
| Frontend     | **Next.js (Bun runtime)**    | SSR & API routes                      |
| Styling      | **Tailwind CSS + Shadcn UI** | Clean, modern UI components           |
| Animations   | **Framer Motion + GSAP**     | Transitions & page animations         |
| State        | **Zustand**                  | Global app state (progress, results)  |
| Crawler      | **Crawlee**                  | Crawl and extract all internal routes |
| Converter    | **Turndown**                 | HTML → Markdown                       |
| PDF Renderer | **Puppeteer**                | Render HTML → PDF with CSS            |

---

## 🧭 User Flow

1. **Landing Page**

   * Title, brief description, and input box for documentation URL.
   * Button: `Start Crawling`.

2. **Crawling Progress Page**

   * Display discovered links in real time.
   * Show progress bar and spinner animation.

3. **Extraction Preview Page**

   * List crawled pages.
   * Buttons: `Convert to Markdown` or `Convert to PDF`.
   * Option: select subset of pages.

4. **Result Page**

   * Download buttons for `.zip` (Markdown bundle) and `.pdf`.
   * Optional preview modal for single Markdown page.

---

## ⚙️ System Architecture

```
┌──────────────────────────────────┐
│          Next.js Frontend        │
│ (Tailwind + Shadcn + FramerMotion│
│    Zustand for state management) │
└───────────────┬──────────────────┘
                │ API Request (URL)
                ▼
┌──────────────────────────────────┐
│         Next.js API Routes        │
│    /api/crawl → Crawlee Engine    │
│    /api/convert/md → Turndown     │
│    /api/convert/pdf → Puppeteer   │
└──────────────────────────────────┘
                │
                ▼
        Files generated (MD/PDF)
```

---

## 📦 Deliverables

* Next.js project scaffold (Bun runtime)
* `src/app` routes: `/`, `/progress`, `/result`
* `src/app/api` routes: `/crawl`, `/convert/md`, `/convert/pdf`
* Zustand store for frontend state
* Example output directory `/outputs/*.md` and `/outputs/*.pdf`

---

## 🧪 Testing Plan

* Test crawling with sample docs: `mui.com`, `nextjs.org/docs`, `tailwindcss.com/docs`.
* Validate Markdown structure and code blocks.
* Test PDF visual accuracy.
* Performance test: limit concurrent Crawlee tasks.

---

## 🧭 Future Enhancements

* Support multiple documentation frameworks (VuePress, Docusaurus, etc.)
* Add user authentication & cloud storage (Supabase / Firebase)
* Export combined `.zip` for multi-page docs
* Add option to convert to `.epub` or `.html`
* Queue system (Redis or BullMQ) for heavy crawls

---

## 👨‍💻 Author

**Muhammad Hakim Saputra** — Full Stack Engineer @ Indico (Telkomsel Group)

Stack expertise: Next.js, GoLang, Laravel, React, Tailwind, HRMS/ATS AI automation.

---

**Version:** v1.0 — November 2025
