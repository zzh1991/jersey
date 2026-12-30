import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useSpring, useReducedMotion } from 'framer-motion'
import { MagnifyingGlassPlus, MagnifyingGlassMinus, X } from '@phosphor-icons/react'
import { cn } from '@/shared/lib/utils'

interface ImageLightboxProps {
  src: string
  isOpen: boolean
  onClose: () => void
  alt?: string
}

// Spring physics for natural motion
const springConfig = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 30,
}

const exitEase = [0.23, 1, 0.32, 1] as const

export default memo(function ImageLightbox({ src, isOpen, onClose, alt = '' }: ImageLightboxProps) {
  const lightboxRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  // Keep a ref for wheel/keyboard handlers and state for UI display
  const scaleRef = useRef(1)
  const [scale, setScale] = useState(1)

  // Spring-based scale for smooth zoom transitions
  const springScale = useSpring(1, springConfig)

  const updateScale = useCallback((nextScale: number) => {
    const clamped = Math.max(0.5, Math.min(3, Math.round(nextScale * 100) / 100))
    scaleRef.current = clamped
    setScale(clamped)
    springScale.set(clamped)
  }, [springScale])

  const handleClose = useCallback(() => {
    onClose()
  }, [onClose])

  const handleExitComplete = useCallback(() => {
    scaleRef.current = 1
    setScale(1)
    springScale.jump(1)
  }, [springScale])

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    handleClose()
  }, [handleClose])

  const handleCloseButtonClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    handleClose()
  }, [handleClose])

  const handleZoomIn = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation()
    updateScale(scaleRef.current + 0.5)
  }, [updateScale])

  const handleZoomOut = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation()
    updateScale(scaleRef.current - 0.5)
  }, [updateScale])

  // Update scale from keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          handleClose()
          break
        case '+':
        case '=':
          handleZoomIn()
          break
        case '-':
          handleZoomOut()
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, handleClose, handleZoomIn, handleZoomOut])

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
      }
    }
  }, [isOpen])

  // Wheel zoom support
  useEffect(() => {
    if (!isOpen) return
    const lightboxEl = lightboxRef.current
    if (!lightboxEl) return

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = e.deltaY > 0 ? -0.25 : 0.25
      updateScale(scaleRef.current + delta)
    }

    lightboxEl.addEventListener('wheel', handleWheel, { passive: false })
    return () => lightboxEl.removeEventListener('wheel', handleWheel)
  }, [isOpen, updateScale])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence onExitComplete={handleExitComplete}>
      {isOpen && (
        <motion.div
          ref={lightboxRef}
          data-lightbox
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: reduced ? 0.01 : 0.2, ease: exitEase } }}
          exit={{ opacity: 0, transition: { duration: reduced ? 0.01 : 0.16, ease: exitEase } }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95"
          onClick={handleBackdropClick}
        >
          {/* Subtle grid pattern for depth */}
          <div
            className="absolute inset-0 opacity-[0.03] pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
              backgroundSize: '40px 40px',
            }}
          />

          {/* Close button - top right */}
          <motion.button
            type="button"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={
              reduced
                ? { opacity: 0, transition: { duration: 0.01 } }
                : { opacity: 0, scale: 0.85, transition: { duration: 0.12, ease: exitEase } }
            }
            transition={reduced ? { duration: 0.01 } : { delay: 0.08, ...springConfig }}
            onClick={handleCloseButtonClick}
            className="absolute top-4 right-4 z-[110] p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </motion.button>

          {/* Zoom controls */}
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={
              reduced
                ? { opacity: 1, transition: { duration: 0.01 } }
                : { opacity: 1, y: 0, transition: { delay: 0.1, ...springConfig } }
            }
            exit={
              reduced
                ? { opacity: 0, transition: { duration: 0.01 } }
                : { opacity: 0, y: 8, transition: { duration: 0.12, ease: exitEase } }
            }
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] flex items-center gap-1 p-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10"
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={scale <= 0.5}
              className={cn(
                'p-2.5 sm:p-2 rounded-full transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] cursor-pointer',
                scale <= 0.5
                  ? 'text-white/30 cursor-not-allowed'
                  : 'text-white/80 hover:text-white hover:bg-white/10 active:scale-95'
              )}
            >
              <MagnifyingGlassMinus className="w-5 h-5" />
            </button>
            <span className="text-xs sm:text-sm text-white/80 min-w-[50px] sm:min-w-[60px] text-center font-mono">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={scale >= 3}
              className={cn(
                'p-2.5 sm:p-2 rounded-full transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] cursor-pointer',
                scale >= 3
                  ? 'text-white/30 cursor-not-allowed'
                  : 'text-white/80 hover:text-white hover:bg-white/10 active:scale-95'
              )}
            >
              <MagnifyingGlassPlus className="w-5 h-5" />
            </button>
          </motion.div>

          {/* Image container handles enter/exit animation separately from zoom scale */}
          <motion.div
            initial={reduced ? { opacity: 0 } : { scale: 0.88, opacity: 0, y: 16 }}
            animate={
              reduced
                ? { opacity: 1, transition: { duration: 0.01 } }
                : { scale: 1, opacity: 1, y: 0, transition: springConfig }
            }
            exit={
              reduced
                ? { opacity: 0, transition: { duration: 0.01 } }
                : { scale: 0.94, opacity: 0, y: 10, transition: { duration: 0.15, ease: exitEase } }
            }
            className="relative flex items-center justify-center"
            onClick={e => e.stopPropagation()}
            style={{
              overflow: 'hidden',
              maxWidth: '95vw',
              maxHeight: '80dvh',
            }}
          >
            <motion.img
              src={src}
              alt={alt}
              style={{
                scale: springScale,
                maxHeight: '80dvh',
                maxWidth: '95vw',
              }}
              className="object-contain select-none"
              draggable={false}
            />
          </motion.div>

          {/* Hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: reduced ? 0 : 0.25, duration: reduced ? 0.01 : 0.2 } }}
            exit={{ opacity: 0, transition: { duration: reduced ? 0.01 : 0.1 } }}
            className="fixed bottom-20 sm:bottom-22 left-1/2 -translate-x-1/2 text-xs text-white/40 z-[110] pointer-events-none"
          >
            点击背景或按 ESC 关闭 - 滚轮缩放
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
})
