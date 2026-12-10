'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, MessageCircle, ShieldCheck, Sparkles, X } from 'lucide-react'
import { optimizeImageUrl, preloadImage, toImageArray } from '@/lib/productImages'
import WhatsAppOrderButton from '@/components/WhatsAppOrderButton'
import type { Product } from '@/types/product'

function formatPrice(price: string | number): string {
  const n = typeof price === 'number' ? price : Number(String(price).replace(/[^0-9.-]/g, ''))
  if (Number.isNaN(n)) return String(price)
  return `\u20A6${n.toLocaleString()}`
}

export default function ProductModal({
  product,
  onClose,
}: {
  product: Product
  onClose: () => void
}) {
  const images = toImageArray(product.imageURLs)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const productId = product._id ?? product.id

  useEffect(() => {
    setCurrentImageIndex(0)
  }, [productId])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    images.forEach((url) => preloadImage(optimizeImageUrl(url, 'modal')))
  }, [productId, images])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && images.length > 1) {
        setCurrentImageIndex((prev) => (prev + 1) % images.length)
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, images.length])

  const goToImage = (index: number) => {
    if (images.length <= 1 || index === currentImageIndex) return
    setIsAnimating(true)
    window.setTimeout(() => {
      setCurrentImageIndex(index)
      setIsAnimating(false)
    }, 150)
  }

  const nextImage = () => {
    if (images.length <= 1) return
    goToImage((currentImageIndex + 1) % images.length)
  }

  const prevImage = () => {
    if (images.length <= 1) return
    goToImage((currentImageIndex - 1 + images.length) % images.length)
  }

  const currentImageUrl = images[currentImageIndex] ? optimizeImageUrl(images[currentImageIndex], 'modal') : ''

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-md p-0 sm:p-4 md:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative w-full max-w-6xl max-h-[96vh] overflow-hidden rounded-t-3xl sm:rounded-3xl border border-white/10 bg-background shadow-2xl animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 sm:px-6 py-4 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-black/35 text-white/90 px-3 py-1.5 text-xs font-medium backdrop-blur-sm border border-white/10">
            {/* <Sparkles size={14} className="text-primary" /> */}
            <span>RockyLuxe Collection</span>
          </div>
          <button
            onClick={onClose}
            className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 border border-white/10 backdrop-blur-sm transition-colors"
            aria-label="Close product details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid md:grid-cols-2 max-h-[96vh] overflow-y-auto md:overflow-hidden md:h-[min(92vh,760px)] [scrollbar-width:thin] [scrollbar-color:rgba(200,162,74,0.45)_transparent] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-primary/35">
          {/* Gallery */}
          <div className="relative bg-secondary/20 md:border-r md:border-border/50 md:flex md:flex-col md:min-h-0">
            <div className="relative w-full overflow-hidden bg-secondary/30 aspect-[4/5] sm:aspect-square md:aspect-auto md:flex-1 md:min-h-0">
              {images.length > 0 ? (
                <img
                  src={currentImageUrl}
                  alt={`${product.name} - image ${currentImageIndex + 1}`}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  width={1200}
                  height={1200}
                  className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-300 ${
                    isAnimating ? 'opacity-60 scale-[0.99]' : 'opacity-100 scale-100'
                  }`}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                  No images available
                </div>
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 to-transparent" />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevImage}
                    className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-background/90 text-foreground shadow-lg border border-border/60 hover:bg-background hover:scale-105 transition-all"
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <button
                    type="button"
                    onClick={nextImage}
                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-background/90 text-foreground shadow-lg border border-border/60 hover:bg-background hover:scale-105 transition-all"
                    aria-label="Next image"
                  >
                    <ChevronRight size={22} />
                  </button>

                  <div className="absolute bottom-4 left-4 z-20 rounded-full bg-black/55 text-white text-xs font-medium px-3 py-1.5 backdrop-blur-sm border border-white/10">
                    {currentImageIndex + 1} / {images.length}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="border-t border-border/60 bg-background/80 px-4 sm:px-6 py-4">
                <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:thin]">
                  {images.map((url, idx) => {
                    const active = idx === currentImageIndex
                    return (
                      <button
                        key={`${url}-${idx}`}
                        type="button"
                        onClick={() => goToImage(idx)}
                        className={`relative shrink-0 h-16 w-16 sm:h-20 sm:w-20 rounded-xl overflow-hidden border bg-secondary/20 transition-all ${
                          active
                            ? 'border-primary ring-2 ring-primary/25 shadow-md'
                            : 'border-border/70 opacity-75 hover:opacity-100 hover:border-primary/40'
                        }`}
                        aria-label={`View image ${idx + 1}`}
                        aria-current={active ? 'true' : undefined}
                      >
                        <img
                          src={optimizeImageUrl(url, 'thumb')}
                          alt={`${product.name} thumbnail ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          width={200}
                          height={200}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col md:h-full md:min-h-0 md:overflow-y-auto bg-background overscroll-contain [scrollbar-width:thin] [scrollbar-color:rgba(200,162,74,0.45)_transparent] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-primary/35 hover:[&::-webkit-scrollbar-thumb]:bg-primary/55">
            <div className="p-6 sm:p-8 md:p-10 flex-1">
              <div className="pr-10">
                <p className="text-primary text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase mb-3">
                  Luxury Jewelry
                </p>
              <h2 className="text-xl sm:text-2xl font-semibold text-foreground leading-snug">
  {product.name}
</h2>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <p className="text-3xl sm:text-4xl font-bold text-gradient">{formatPrice(product.price)}</p>
                {product.category && (
                  <span
                    className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold border ${
                      product.category === 'In Stock'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : product.category === 'Out of Stock'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}
                  >
                    {product.category}
                  </span>
                )}
              </div>

              <div className="mt-8 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold tracking-wide text-foreground/90 uppercase">Description</h3>
                  <p className="mt-3 text-muted-foreground leading-relaxed text-[15px] sm:text-base">
                    {product.description?.trim() || 'A beautifully crafted RockyLuxe piece designed to elevate your look with timeless elegance.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="rounded-xl border border-border/60 bg-secondary/20 px-4 py-3">
                    <div className="flex items-center gap-2 text-foreground font-medium text-sm">
                      <ShieldCheck size={16} className="text-primary" />
                      Authentic Quality
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">Carefully selected for a premium finish.</p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-secondary/20 px-4 py-3">
                    <div className="flex items-center gap-2 text-foreground font-medium text-sm">
                      <MessageCircle size={16} className="text-primary" />
                      Personal Assistance
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">Order directly on WhatsApp with ease.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="border-t border-border/60 p-6 sm:p-8 md:px-10 md:py-7 bg-background/95 backdrop-blur-sm">
              <div className="flex flex-col gap-3">
                <WhatsAppOrderButton
                  product={product}
                  orderOptions={{
                    imageUrl: images[currentImageIndex],
                    imageIndex: currentImageIndex,
                    totalImages: images.length,
                  }}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 bg-primary text-primary-foreground font-bold rounded-xl hover:opacity-95 transition-all hover:shadow-[0_10px_30px_rgba(200,162,74,0.25)] text-base"
                >
                  <MessageCircle size={20} />
                  Order on WhatsApp
                </WhatsAppOrderButton>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full px-6 py-3.5 border border-border text-foreground/90 font-semibold rounded-xl hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
              <p className="mt-4 text-xs text-muted-foreground text-center">
                Tip: Use left/right arrow keys to browse products.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
