'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useCrawlStore } from '@/stores/useCrawlStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Loader2, CheckCircle2, XCircle, Globe, FileText, Clock, Timer } from 'lucide-react'

export default function ProgressPage() {
  const router = useRouter()
  const { url, pages, setPages, progress, setProgress } = useCrawlStore()
  const [isCrawling, setIsCrawling] = useState(false)

  useEffect(() => {
    if (!url) {
      router.push('/')
      return
    }

    if (!isCrawling && progress.status === 'idle') {
      startCrawling()
    }
  }, [url])

  const startCrawling = async () => {
    setIsCrawling(true)
    const startTime = Date.now()
    setProgress({ 
      status: 'crawling', 
      currentUrl: url, 
      pagesDiscovered: 0, 
      pagesProcessed: 0,
      percentage: 0,
      estimatedTimeRemaining: 0,
      startTime
    })

    try {
      const response = await fetch('/api/crawl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })

      const data = await response.json()

      if (data.success) {
        const pagesWithSelection = data.pages.map((page: any) => ({
          ...page,
          selected: true,
        }))
        
        setPages(pagesWithSelection)
        setProgress({
          status: 'completed',
          pagesDiscovered: data.count,
          pagesProcessed: data.count,
          percentage: 100,
          estimatedTimeRemaining: 0,
        })

        toast.success('Crawling completed!', {
          description: `Successfully discovered ${data.count} pages`
        })

        // Auto navigate to result page after 1 second
        setTimeout(() => {
          router.push('/result')
        }, 1000)
      } else {
        setProgress({
          status: 'error',
          error: data.error || 'Failed to crawl documentation',
        })
        toast.error('Crawling failed', {
          description: data.error || 'Failed to crawl documentation'
        })
      }
    } catch (error) {
      const errorMessage = String(error)
      setProgress({
        status: 'error',
        error: errorMessage,
      })
      toast.error('Crawling error', {
        description: errorMessage
      })
    } finally {
      setIsCrawling(false)
    }
  }

  const progressPercentage = progress.pagesDiscovered > 0
    ? (progress.pagesProcessed / progress.pagesDiscovered) * 100
    : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900 p-4 py-12">
      <div className="absolute inset-0 bg-grid-slate-200/50 dark:bg-grid-slate-700/25 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] pointer-events-none" />
      
      <div className="max-w-3xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            onClick={() => router.push('/')}
            className="mb-4 hover:bg-primary/10"
          >
            ← Back to Home
          </Button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-3">
            <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-slate-900 via-primary to-slate-700 dark:from-slate-100 dark:via-primary dark:to-slate-300 bg-clip-text text-transparent">
              Crawling Documentation
            </h1>
            {progress.status === 'crawling' && (
              <Badge variant="secondary" className="animate-pulse">
                <Clock className="w-3 h-3 mr-1" />
                In Progress
              </Badge>
            )}
            {progress.status === 'completed' && (
              <Badge className="bg-green-600">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Completed
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground text-lg">
            Discovering and extracting content from documentation pages...
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-2 shadow-xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  {progress.status === 'crawling' && (
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  )}
                  {progress.status === 'completed' && (
                    <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-xl">
                      <CheckCircle2 className="h-6 w-6 text-green-600" />
                    </div>
                  )}
                  {progress.status === 'error' && (
                    <div className="p-3 bg-destructive/10 rounded-xl">
                      <XCircle className="h-6 w-6 text-destructive" />
                    </div>
                  )}
                  {progress.status === 'idle' && (
                    <div className="p-3 bg-muted rounded-xl">
                      <FileText className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <CardTitle className="text-xl">
                    {progress.status === 'crawling' && 'Crawling in Progress...'}
                    {progress.status === 'completed' && 'Crawling Completed!'}
                    {progress.status === 'error' && 'Crawling Failed'}
                    {progress.status === 'idle' && 'Initializing...'}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    <span className="flex items-center gap-2 text-sm">
                      <Globe className="h-3.5 w-3.5" />
                      <span className="truncate">{url}</span>
                    </span>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {progress.status !== 'error' && (
                <>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">
                        {progress.pagesProcessed} / {progress.pagesDiscovered || '...'} pages ({Math.round(progress.percentage || 0)}%)
                      </span>
                    </div>
                    <Progress value={progress.percentage || 0} className="h-2" />
                    {progress.status === 'crawling' && progress.estimatedTimeRemaining > 0 && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Timer className="h-3 w-3" />
                        <span>Estimated time: {Math.ceil(progress.estimatedTimeRemaining / 1000)}s</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Card className="border-2">
                      <CardContent className="pt-6">
                        <p className="text-sm text-muted-foreground mb-2 font-medium">Pages Discovered</p>
                        <p className="text-3xl font-bold text-primary">{progress.pagesDiscovered}</p>
                      </CardContent>
                    </Card>
                    <Card className="border-2">
                      <CardContent className="pt-6">
                        <p className="text-sm text-muted-foreground mb-2 font-medium">Pages Processed</p>
                        <p className="text-3xl font-bold text-primary">{progress.pagesProcessed}</p>
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}

              {progress.status === 'error' && (
                <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <p className="text-sm font-medium text-destructive mb-2">Error Details:</p>
                  <p className="text-sm text-muted-foreground">{progress.error}</p>
                  <Button
                    onClick={() => router.push('/')}
                    variant="destructive"
                    className="mt-4"
                  >
                    Try Again
                  </Button>
                </div>
              )}

              {progress.status === 'completed' && (
                <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <p className="text-sm font-medium text-green-900 dark:text-green-100">
                    Successfully crawled {pages.length} pages! Redirecting...
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {pages.length > 0 && progress.status === 'crawling' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6"
          >
            <Card className="border-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Discovered Pages</CardTitle>
                  <Badge variant="secondary">{pages.length} pages</Badge>
                </div>
              </CardHeader>
              <Separator />
              <CardContent className="pt-6">
                <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                  {pages.map((page, index) => (
                    <motion.div
                      key={page.url}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="flex items-start gap-3 p-3 bg-muted/50 hover:bg-muted rounded-lg border border-transparent hover:border-primary/20 transition-all"
                    >
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-1 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{page.title}</p>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">{page.url}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">#{index + 1}</Badge>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  )
}
