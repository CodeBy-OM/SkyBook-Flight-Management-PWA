'use client'

import { useEffect, useState } from 'react'
import { X, Download } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function PWAInstallBanner() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(true) // start hidden

  useEffect(() => {
    if (typeof window === 'undefined') return
    const alreadyDismissed = localStorage.getItem('pwa-banner-dismissed')
    if (alreadyDismissed) return

    const handler = (e: Event) => {
      e.preventDefault()
      setPrompt(e as BeforeInstallPromptEvent)
      setDismissed(false)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  async function handleInstall() {
    if (!prompt) return
    await prompt.prompt()
    const { outcome } = await prompt.userChoice
    if (outcome === 'accepted') dismiss()
  }

  function dismiss() {
    setDismissed(true)
    localStorage.setItem('pwa-banner-dismissed', '1')
  }

  if (dismissed || !prompt) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-50 card p-4 shadow-xl border border-brand-100 animate-fade-up">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center flex-shrink-0">
          <span className="text-white text-lg">✈️</span>
        </div>
        <div className="flex-1">
          <p className="font-display font-bold text-slate-900 text-sm">Install SkyBook</p>
          <p className="text-xs text-slate-500 mt-0.5">Add to home screen for quick access to your bookings</p>
          <button onClick={handleInstall} className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline">
            <Download className="w-3.5 h-3.5" />
            Install App
          </button>
        </div>
        <button onClick={dismiss} className="text-slate-400 hover:text-slate-600 flex-shrink-0">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
