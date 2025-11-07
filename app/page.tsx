'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useCrawlStore } from '@/stores/useCrawlStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { FileText, Loader2, Sparkles, Zap, Download } from 'lucide-react'

export default function Home() {
  const [url, setUrl] = useState('')
  const [isValidating, setIsValidating] = useState(false)
  const router = useRouter()
  const { setUrl: setStoreUrl, reset } = useCrawlStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!url) return

    // Validate URL format
    try {
      new URL(url)
    } catch {
      toast.error('Invalid URL', {
        description: 'Please enter a valid URL format (e.g., https://example.com)'
      })
      return
    }

    setIsValidating(true)
    reset()
    setStoreUrl(url)
    
    // Navigate to progress page
    router.push('/progress')
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900 p-4">
      <div className="absolute inset-0 bg-grid-slate-200/50 dark:bg-grid-slate-700/25 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] pointer-events-none" aria-hidden="true" />
      
      <section className="w-full max-w-2xl relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl relative z-10"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary to-primary/80 rounded-2xl mb-6 shadow-lg shadow-primary/20"
          >
            <FileText className="w-10 h-10 text-primary-foreground" />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="flex items-center justify-center gap-2 mb-4"
          >
            <Badge variant="secondary" className="text-xs font-semibold">
              <Sparkles className="w-3 h-3 mr-1" />
              v1.0
            </Badge>
            <Badge variant="outline" className="text-xs">
              <Zap className="w-3 h-3 mr-1" />
              Fast & Reliable
            </Badge>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-slate-900 via-primary to-slate-700 dark:from-slate-100 dark:via-primary dark:to-slate-300 bg-clip-text text-transparent"
          >
            Docs2MD
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto px-4"
          >
            Convert documentation websites into AI-friendly Markdown & PDF files. Perfect for vibe coding with ChatGPT, Claude & Copilot.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="border-2 shadow-xl shadow-black/5 backdrop-blur">
            <CardHeader className="space-y-3">
              <CardTitle className="text-xl sm:text-2xl">Enter Documentation URL</CardTitle>
              <CardDescription className="text-sm sm:text-base">
                Provide the root URL of the documentation you want to convert
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="url" className="text-sm font-semibold">
                    Documentation URL
                  </Label>
                  <Input
                    id="url"
                    type="url"
                    placeholder="https://mui.com/material-ui/getting-started/"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="h-12 text-base border-2 focus:border-primary transition-colors"
                    required
                  />
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <span className="text-primary">💡</span>
                    Example: https://nextjs.org/docs or https://tailwindcss.com/docs
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base"
                  disabled={isValidating || !url}
                >
                  {isValidating ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Starting...
                    </>
                  ) : (
                    'Start Crawling'
                  )}
                </Button>
              </form>

              <Separator className="my-6" />
              
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="font-semibold text-sm">Perfect for AI Vibe Coding</h3>
                  <Badge variant="secondary" className="text-xs">
                    <Sparkles className="w-3 h-3 mr-1" />
                    AI-Ready
                  </Badge>
                </div>
                <div className="grid gap-3">
                  <div className="flex items-start gap-3 text-sm">
                    <Badge className="mt-0.5">1</Badge>
                    <div>
                      <p className="font-medium">Convert documentation to Markdown/PDF</p>
                      <p className="text-xs text-muted-foreground">Extract clean, structured content from any docs site</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-sm">
                    <Badge className="mt-0.5">2</Badge>
                    <div>
                      <p className="font-medium">Optional AI enhancement with GPT-4o-mini</p>
                      <p className="text-xs text-muted-foreground">Optimize formatting for better AI comprehension (~$0.0001/page)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-sm">
                    <Badge className="mt-0.5">3</Badge>
                    <div>
                      <p className="font-medium">Feed context to your AI assistant</p>
                      <p className="text-xs text-muted-foreground">Paste into ChatGPT, Claude, or Copilot chat</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 text-sm">
                    <Badge className="mt-0.5">4</Badge>
                    <div>
                      <p className="font-medium">Get accurate, hallucination-free responses</p>
                      <p className="text-xs text-muted-foreground">AI generates code with precise documentation context</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-center mt-8"
        >
          <p className="text-sm text-muted-foreground mb-3">Powered by</p>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <Badge variant="outline">Next.js 16</Badge>
            <Badge variant="outline">GPT-4o-mini</Badge>
            <Badge variant="outline">Bun</Badge>
            <Badge variant="outline">Tailwind CSS v4</Badge>
          </div>
        </motion.div>
      </motion.div>
      </section>
    </main>
  )
}
