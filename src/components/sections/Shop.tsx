'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from '@/components/ProductCard'
import type { Product } from '@/types/product'
import { getPrimaryImage, optimizeImageUrl, preloadImage } from '@/lib/productImages'

const ITEMS_PER_PAGE = 3

function getProductTimestamp(product: Product): number {
  const anyProduct = product as Product & { createdAt?: string; updatedAt?: string }
  if (anyProduct.createdAt) {
    const t = new Date(anyProduct.createdAt).getTime()
    if (!Number.isNaN(t)) return t
  }
  if (product._id && product._id.length >= 8) {
    // Mongo ObjectId prefix encodes creation time (seconds)
    const seconds = parseInt(product._id.substring(0, 8), 16)
    if (!Number.isNaN(seconds)) return seconds * 1000
  }
  return 0
}

export default function Shop({
  onProductClick,
}: {
  onProductClick: (product: Product) => void
}) {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const paginationRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(
          // 'http://localhost:4000/jewelry/getallproducts'
          'https://rockyluxe-bd.onrender.com/jewelry/getallproducts'
        )
        const data = await res.json()

        setProducts(Array.isArray(data) ? data : [])
      } catch (err) {
        console.log('Error fetching products:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchProducts()
  }, [])

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => getProductTimestamp(b) - getProductTimestamp(a))
  }, [products])

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / ITEMS_PER_PAGE))

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages)
  }, [currentPage, totalPages])

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE
    return sortedProducts.slice(start, start + ITEMS_PER_PAGE)
  }, [sortedProducts, currentPage])

  // Preload current page images (and the next page) so they appear instantly.
  useEffect(() => {
    const urlsToPreload = paginatedProducts
      .map((p) => optimizeImageUrl(getPrimaryImage(p.imageURLs), 'card'))
      .filter(Boolean)

    const nextPageStart = currentPage * ITEMS_PER_PAGE
    const nextPage = sortedProducts.slice(nextPageStart, nextPageStart + ITEMS_PER_PAGE)
    nextPage.forEach((p) => {
      const url = optimizeImageUrl(getPrimaryImage(p.imageURLs), 'card')
      if (url) urlsToPreload.push(url)
    })

    urlsToPreload.forEach(preloadImage)
  }, [paginatedProducts, sortedProducts, currentPage])

  // Keep the active page button visible when there are many pages.
  useEffect(() => {
    const container = paginationRef.current
    const activePage = container?.querySelector<HTMLButtonElement>(`[data-page="${currentPage}"]`)
    if (!container || !activePage) return

    const pageLeft = activePage.offsetLeft - container.offsetLeft
    const pageRight = pageLeft + activePage.offsetWidth
    if (pageLeft < container.scrollLeft) {
      container.scrollTo({ left: pageLeft, behavior: 'smooth' })
    } else if (pageRight > container.scrollLeft + container.clientWidth) {
      container.scrollTo({ left: pageRight - container.clientWidth, behavior: 'smooth' })
    }
  }, [currentPage])

  const goToPage = (page: number) => {
    const next = Math.min(Math.max(page, 1), totalPages)
    setCurrentPage(next)
    const section = document.getElementById('shop')
    if (section) {
      const top = section.getBoundingClientRect().top + window.scrollY - 100
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' })
    }
  }

  return (
    <section id="shop" className="relative py-24 bg-background overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-1/4 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -ml-48"></div>
        <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -mr-48"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20 animate-fade-in-up">
          <p className="text-primary text-sm sm:text-base font-semibold tracking-widest uppercase mb-4">
            Curated Excellence
          </p>

          <h2 className="text-5xl sm:text-6xl font-bold text-foreground mb-6">
            <span className="text-gradient">Our Collections</span>
          </h2>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Handpicked jewelry pieces that celebrate your unique style and sophistication
          </p>

          <div className="w-16 h-1 bg-gradient-to-r from-transparent via-primary to-transparent mx-auto mt-8"></div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="glass rounded-xl p-6 animate-pulse">
                <div className="bg-muted h-72 rounded-lg mb-6"></div>
                <div className="h-5 bg-muted rounded mb-3"></div>
                <div className="h-4 bg-muted rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">No pieces available at the moment. Please check back soon.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {paginatedProducts.map((product, index) => (
                <div
                  key={product._id || product.id || `${product.name}-${index}`}
                  className="animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <ProductCard
                    product={product}
                    onViewMore={() => onProductClick(product)}
                  />
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-14 flex flex-col items-center gap-4">
                <p className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}-
                  {Math.min(currentPage * ITEMS_PER_PAGE, sortedProducts.length)} of {sortedProducts.length}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/70 bg-background/70 text-foreground hover:border-primary/40 hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <div
                    ref={paginationRef}
                    className="flex w-[8.5rem] flex-none items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                      <button
                        key={page}
                        data-page={page}
                        onClick={() => goToPage(page)}
                        className={`h-10 min-w-10 shrink-0 px-3 rounded-full text-sm font-semibold transition-all ${
                          page === currentPage
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'border border-border/70 bg-background/70 text-foreground/80 hover:border-primary/40 hover:text-primary'
                        }`}
                        aria-label={`Go to page ${page}`}
                        aria-current={page === currentPage ? 'page' : undefined}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/70 bg-background/70 text-foreground hover:border-primary/40 hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label="Next page"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}










