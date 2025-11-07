'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useCrawlStore } from '@/stores/useCrawlStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { FileText, Download, Loader2, CheckCircle2, FileCode, Eye, Package, Sparkles, Zap, AlertTriangle } from 'lucide-react'

export default function ResultPage() {
  const router = useRouter()
  const { url, pages, togglePageSelection } = useCrawlStore()
  const [isConverting, setIsConverting] = useState(false)
  const [useAI, setUseAI] = useState(false)
  const [previewPage, setPreviewPage] = useState<any>(null)
  const [showPreview, setShowPreview] = useState(false)
  const [conversionProgress, setConversionProgress] = useState(0)
  const [estimatedTime, setEstimatedTime] = useState(0)
  
  const MAX_AI_PAGES = 5

  useEffect(() => {
    if (!url || pages.length === 0) {
      router.push('/')
    }
  }, [url, pages, router])

  if (!url || pages.length === 0) {
    return null
  }

  const selectedPages = pages.filter(p => p.selected)

  const handleConvertToMarkdown = async () => {
    if (selectedPages.length === 0) {
      toast.error('No pages selected', {
        description: 'Please select at least one page to convert'
      })
      return
    }

    // AI limit validation
    if (useAI && selectedPages.length > MAX_AI_PAGES) {
      toast.error('AI Enhancement Limit', {
        description: `AI enhancement is limited to ${MAX_AI_PAGES} pages per conversion. You have ${selectedPages.length} pages selected.`
      })
      return
    }

    setIsConverting(true)
    setConversionProgress(0)
    const startTime = Date.now()

    // Estimate time: ~2s per page without AI, ~5s with AI
    const estimatedMs = selectedPages.length * (useAI ? 5000 : 2000)
    setEstimatedTime(estimatedMs)

    // Simulate progress (actual progress is tracked on server)
    const progressInterval = setInterval(() => {
      setConversionProgress(prev => {
        const elapsed = Date.now() - startTime
        const estimated = Math.min((elapsed / estimatedMs) * 100, 95)
        return Math.max(prev, estimated)
      })
    }, 500)

    try {
      const response = await fetch('/api/convert/md', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pages: selectedPages, useAI }),
      })

      const data = await response.json()

      clearInterval(progressInterval)
      setConversionProgress(100)

      if (data.success) {
        // Download the zip file
        const blob = new Blob([Uint8Array.from(atob(data.data), c => c.charCodeAt(0))], {
          type: 'application/zip',
        })
        const downloadUrl = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = downloadUrl
        a.download = data.filename
        a.click()
        URL.revokeObjectURL(downloadUrl)
        
        toast.success('Conversion completed!', {
          description: `Successfully converted ${selectedPages.length} pages to Markdown${useAI ? ' with AI enhancement' : ''}`
        })
      } else {
        toast.error('Conversion failed', {
          description: data.error || 'An error occurred during conversion'
        })
      }
    } catch (error) {
      clearInterval(progressInterval)
      toast.error('Conversion error', {
        description: String(error)
      })
    } finally {
      setIsConverting(false)
      setConversionProgress(0)
      setEstimatedTime(0)
    }
  }

  const handleConvertToPDF = async () => {
    if (selectedPages.length === 0) {
      toast.error('No pages selected', {
        description: 'Please select at least one page to convert'
      })
      return
    }

    // AI limit validation
    if (useAI && selectedPages.length > MAX_AI_PAGES) {
      toast.error('AI Enhancement Limit', {
        description: `AI enhancement is limited to ${MAX_AI_PAGES} pages per conversion. You have ${selectedPages.length} pages selected.`
      })
      return
    }

    setIsConverting(true)
    setConversionProgress(0)
    const startTime = Date.now()

    // Estimate time: ~3s per page without AI, ~6s with AI
    const estimatedMs = selectedPages.length * (useAI ? 6000 : 3000)
    setEstimatedTime(estimatedMs)

    // Simulate progress
    const progressInterval = setInterval(() => {
      setConversionProgress(prev => {
        const elapsed = Date.now() - startTime
        const estimated = Math.min((elapsed / estimatedMs) * 100, 95)
        return Math.max(prev, estimated)
      })
    }, 500)

    try {
      const response = await fetch('/api/convert/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pages: selectedPages, useAI }),
      })

      const data = await response.json()

      clearInterval(progressInterval)
      setConversionProgress(100)

      if (data.success) {
        // Download the PDF file
        const blob = new Blob([Uint8Array.from(atob(data.data), c => c.charCodeAt(0))], {
          type: 'application/pdf',
        })
        const downloadUrl = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = downloadUrl
        a.download = data.filename
        a.click()
        URL.revokeObjectURL(downloadUrl)
        
        toast.success('Conversion completed!', {
          description: `Successfully converted ${selectedPages.length} pages to PDF${useAI ? ' with AI enhancement' : ''}`
        })
      } else {
        toast.error('Conversion failed', {
          description: data.error || 'An error occurred during conversion'
        })
      }
    } catch (error) {
      clearInterval(progressInterval)
      toast.error('Conversion error', {
        description: String(error)
      })
    } finally {
      setIsConverting(false)
      setConversionProgress(0)
      setEstimatedTime(0)
    }
  }

  const handlePreview = (page: any) => {
    setPreviewPage(page)
    setShowPreview(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900 p-4 py-12">
      <div className="absolute inset-0 bg-grid-slate-200/50 dark:bg-grid-slate-700/25 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] pointer-events-none" />
      
      <div className="max-w-6xl mx-auto relative z-10">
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
            ← Start New Conversion
          </Button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-slate-900 via-primary to-slate-700 dark:from-slate-100 dark:via-primary dark:to-slate-300 bg-clip-text text-transparent">
                  Conversion Ready
                </h1>
                <Badge className="bg-green-600">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Ready
                </Badge>
              </div>
              <p className="text-muted-foreground text-base sm:text-lg">
                <Badge variant="secondary" className="mr-2">{selectedPages.length}</Badge>
                of {pages.length} pages selected
              </p>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <Package className="h-12 w-12 text-primary" />
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <Card className="border-2 shadow-xl">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg sm:text-xl">Crawled Pages</CardTitle>
                    <CardDescription className="mt-1 text-sm">
                      Select the pages you want to include in the conversion
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="text-sm self-start sm:self-center">
                    {pages.length} total
                  </Badge>
                </div>
              </CardHeader>
              <Separator />
              <CardContent className="pt-6">
                <div className="space-y-2 max-h-[400px] sm:max-h-[500px] lg:max-h-[600px] overflow-y-auto pr-2">
                  {pages.map((page, index) => (
                    <motion.div
                      key={page.url}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.01 }}
                      className={`flex items-center gap-2 sm:gap-3 p-3 sm:p-4 rounded-xl border-2 transition-all cursor-pointer group ${
                        page.selected
                          ? 'bg-primary/5 border-primary shadow-sm'
                          : 'bg-card border-border hover:border-primary/30 hover:shadow-sm'
                      }`}
                      onClick={() => togglePageSelection(page.url)}
                    >
                      <input
                        type="checkbox"
                        checked={page.selected}
                        onChange={() => togglePageSelection(page.url)}
                        className="h-4 w-4 rounded border-2 accent-primary"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate group-hover:text-primary transition-colors">{page.title}</p>
                        <p className="text-xs text-muted-foreground truncate mt-1">{page.url}</p>
                      </div>
                      <Badge variant="outline" className="text-xs flex-shrink-0">#{index + 1}</Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="flex-shrink-0 h-8 w-8 p-0"
                        onClick={(e) => {
                          e.stopPropagation()
                          handlePreview(page)
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </motion.div>
                  ))}
                </div>

                <Separator className="my-4" />
                
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => pages.forEach(p => !p.selected && togglePageSelection(p.url))}
                    className="flex-1"
                  >
                    Select All
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => pages.forEach(p => p.selected && togglePageSelection(p.url))}
                    className="flex-1"
                  >
                    Deselect All
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <Card className="border-2 bg-gradient-to-br from-primary/5 to-primary/10">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <Badge variant="secondary">Beta</Badge>
                </div>
                <CardTitle className="text-xl">AI Enhancement</CardTitle>
                <CardDescription className="mt-2">
                  Use GPT-4o-mini to improve formatting, structure, and readability
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div 
                  className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all cursor-pointer ${
                    useAI 
                      ? 'bg-primary/10 border-primary' 
                      : 'bg-muted/30 border-border hover:border-primary/30'
                  }`}
                  onClick={() => setUseAI(!useAI)}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={useAI}
                      onChange={(e) => setUseAI(e.target.checked)}
                      className="h-4 w-4 rounded border-2 accent-primary"
                    />
                    <div>
                      <Label className="font-semibold cursor-pointer">
                        Enable AI Enhancement
                      </Label>
                      <p className="text-xs text-muted-foreground mt-1">
                        Optimize content structure and formatting
                      </p>
                    </div>
                  </div>
                  <Zap className={`h-5 w-5 ${useAI ? 'text-primary' : 'text-muted-foreground'}`} />
                </div>
                
                {useAI && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-3"
                  >
                    {selectedPages.length > MAX_AI_PAGES && (
                      <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                          <div className="text-xs">
                            <p className="font-medium text-amber-900 dark:text-amber-100">
                              AI Limit: Max {MAX_AI_PAGES} pages
                            </p>
                            <p className="text-amber-700 dark:text-amber-300 mt-1">
                              You have {selectedPages.length} pages selected. Please reduce selection to {MAX_AI_PAGES} or fewer.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div className="p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg text-sm">
                      <p className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                        ✨ AI Features:
                      </p>
                      <ul className="space-y-1 text-blue-800 dark:text-blue-200 text-xs">
                        <li>• Smart heading hierarchy</li>
                        <li>• Clean formatting & spacing</li>
                        <li>• Improved code blocks</li>
                        <li>• Better list structure</li>
                        <li>• Remove duplicates & noise</li>
                      </ul>
                      <p className="text-xs text-blue-700 dark:text-blue-300 mt-3">
                        💰 Cost: ~${(selectedPages.length * 0.0002).toFixed(4)} (estimated)
                      </p>
                    </div>
                  </motion.div>
                )}
              </CardContent>
            </Card>
            
            <Separator className="my-4" />
            
            <Card className="border-2 shadow-xl bg-gradient-to-br from-card to-primary/5">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <FileCode className="h-5 w-5 text-primary" />
                  <Badge variant="secondary">Popular</Badge>
                </div>
                <CardTitle className="text-xl">Convert to Markdown</CardTitle>
                <CardDescription className="mt-2">
                  Download as .zip with individual .md files and combined documentation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full h-12 text-base shadow-lg"
                  onClick={handleConvertToMarkdown}
                  disabled={isConverting || selectedPages.length === 0 || (useAI && selectedPages.length > MAX_AI_PAGES)}
                >
                  {isConverting ? (
                    <div className="flex flex-col items-center gap-1 w-full">
                      <div className="flex items-center">
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Converting... {Math.round(conversionProgress)}%
                      </div>
                      {estimatedTime > 0 && (
                        <span className="text-xs opacity-75">
                          ~{Math.ceil((estimatedTime - (conversionProgress / 100 * estimatedTime)) / 1000)}s remaining
                        </span>
                      )}
                    </div>
                  ) : (
                    <>
                      <Download className="mr-2 h-5 w-5" />
                      Download Markdown
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 shadow-xl">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-xl">Convert to PDF</CardTitle>
                <CardDescription className="mt-2">
                  Download as single merged PDF file ready for printing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full h-12 text-base"
                  variant="secondary"
                  onClick={handleConvertToPDF}
                  disabled={isConverting || selectedPages.length === 0 || (useAI && selectedPages.length > MAX_AI_PAGES)}
                >
                  {isConverting ? (
                    <div className="flex flex-col items-center gap-1 w-full">
                      <div className="flex items-center">
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Converting... {Math.round(conversionProgress)}%
                      </div>
                      {estimatedTime > 0 && (
                        <span className="text-xs opacity-75">
                          ~{Math.ceil((estimatedTime - (conversionProgress / 100 * estimatedTime)) / 1000)}s remaining
                        </span>
                      )}
                    </div>
                  ) : (
                    <>
                      <Download className="mr-2 h-5 w-5" />
                      Download PDF
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 bg-muted/50">
              <CardHeader>
                <CardTitle className="text-base">Summary</CardTitle>
              </CardHeader>
              <Separator />
              <CardContent className="pt-6">
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total Pages:</span>
                    <Badge variant="secondary">{pages.length}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Selected:</span>
                    <Badge className="bg-primary">{selectedPages.length}</Badge>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Source:</span>
                    <span className="font-medium text-xs truncate ml-2">{new URL(url).hostname}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <Dialog open={showPreview} onOpenChange={setShowPreview}>
          <DialogContent className="max-w-[95vw] sm:max-w-3xl md:max-w-4xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-base sm:text-lg">{previewPage?.title}</DialogTitle>
              <DialogDescription className="text-sm break-all">{previewPage?.url}</DialogDescription>
            </DialogHeader>
            <div
              className="prose prose-sm sm:prose dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: previewPage?.content || '' }}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
