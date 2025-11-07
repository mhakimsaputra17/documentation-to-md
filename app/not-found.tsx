'use client'

import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileQuestion, Home, ArrowLeft, Search } from 'lucide-react'

export default function NotFound() {
  const router = useRouter()

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900 p-4">
      <div className="absolute inset-0 bg-grid-slate-200/50 dark:bg-grid-slate-700/25 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] pointer-events-none" aria-hidden="true" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl relative z-10"
      >
        <Card className="border-2 shadow-xl">
          <CardHeader className="text-center space-y-4">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-flex mx-auto items-center justify-center w-20 h-20 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl shadow-lg shadow-amber-500/20"
            >
              <FileQuestion className="w-10 h-10 text-white" />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <CardTitle className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-slate-900 via-primary to-slate-700 dark:from-slate-100 dark:via-primary dark:to-slate-300 bg-clip-text text-transparent">
                404 - Page Not Found
              </CardTitle>
              <CardDescription className="text-sm sm:text-base mt-3 px-4">
                The page you're looking for doesn't exist or has been moved.
              </CardDescription>
            </motion.div>
          </CardHeader>

          <CardContent className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-muted/50 p-4 rounded-lg border"
            >
              <p className="text-sm text-muted-foreground text-center">
                Don't worry! You can navigate back to the home page or explore our documentation converter.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid sm:grid-cols-2 gap-3"
            >
              <Button
                onClick={() => router.push('/')}
                className="w-full h-12 text-base shadow-lg"
              >
                <Home className="mr-2 h-5 w-5" />
                Go to Home
              </Button>

              <Button
                onClick={() => router.back()}
                variant="secondary"
                className="w-full h-12 text-base"
              >
                <ArrowLeft className="mr-2 h-5 w-5" />
                Go Back
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="pt-4 border-t"
            >
              <div className="text-center space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Quick Links</p>
                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <a 
                    href="/" 
                    className="hover:text-primary transition-colors hover:underline"
                  >
                    Documentation Converter
                  </a>
                  <span>•</span>
                  <a 
                    href="https://github.com/yourusername/docs2md" 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors hover:underline"
                  >
                    GitHub
                  </a>
                </div>
              </div>
            </motion.div>
          </CardContent>
        </Card>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-center mt-6"
        >
          <p className="text-sm text-muted-foreground">
            <Search className="inline h-4 w-4 mr-1" />
            Looking for something specific? Try starting from the home page.
          </p>
        </motion.div>
      </motion.div>
    </main>
  )
}
