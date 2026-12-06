import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X, ShoppingBag, Info, Phone, Shield } from 'lucide-react'

const navItems = [
  { label: 'Shop', id: 'shop', icon: ShoppingBag },
  { label: 'About', id: 'about', icon: Info },
  { label: 'Contact', id: 'contact', icon: Phone },
]

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    element?.scrollIntoView({ behavior: 'smooth' })
    setIsOpen(false)
  }

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-[55] bg-black/55 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile side drawer */}
      <aside
        className={`fixed top-0 right-0 z-[60] h-full w-[min(86vw,340px)] bg-background/[0.98] border-l border-primary/15 shadow-2xl transform transition-transform duration-300 ease-out md:hidden ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Mobile navigation"
        aria-hidden={!isOpen}
      >
        <div className="flex h-full flex-col">
          {/* Drawer header */}
          <div className="flex items-center justify-between px-5 py-5 border-b border-border/60">
            <div className="flex items-center gap-3">
              <img
                src="/logo.jpg"
                alt="ROCKYLUXE"
                className="w-10 h-10 object-cover rounded-md ring-1 ring-primary/30"
              />
              <div>
                <p className="text-primary font-bold text-lg leading-tight tracking-wide">ROCKYLUXE</p>
                <p className="text-[11px] text-muted-foreground tracking-[0.2em] uppercase">Luxury Jewelry</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/70 text-foreground/80 hover:text-primary hover:border-primary/40 hover:bg-primary/5 transition-colors"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>

          {/* Drawer links */}
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <p className="px-3 mb-3 text-[11px] font-semibold tracking-[0.25em] text-muted-foreground uppercase">
              Navigation
            </p>
            <nav className="flex flex-col gap-2">
              {navItems.map(({ label, id, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => scrollToSection(id)}
                  className="group flex items-center gap-3 w-full rounded-xl px-4 py-3.5 text-left text-foreground/90 hover:text-primary hover:bg-primary/10 border border-transparent hover:border-primary/15 transition-all duration-200"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary/15 transition-colors">
                    <Icon size={18} />
                  </span>
                  <span className="text-[15px] font-semibold tracking-wide">{label}</span>
                </button>
              ))}

              <Link
                to="/admin"
                onClick={() => setIsOpen(false)}
                className="group flex items-center gap-3 w-full rounded-xl px-4 py-3.5 text-left text-foreground/90 hover:text-primary hover:bg-primary/10 border border-transparent hover:border-primary/15 transition-all duration-200"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary/15 transition-colors">
                  <Shield size={18} />
                </span>
                <span className="text-[15px] font-semibold tracking-wide">Admin</span>
              </Link>
            </nav>
          </div>

          {/* Drawer footer */}
          <div className="px-5 py-5 border-t border-border/60 bg-primary/[0.03]">
            <p className="text-sm font-medium text-foreground">Timeless elegance, crafted for you.</p>
            <p className="mt-1 text-xs text-muted-foreground">Explore our curated luxury collections.</p>
          </div>
        </div>
      </aside>

      {/* Top nav */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-background/95 glass border-b border-border/50 backdrop-blur-sm shadow-sm'
            : 'bg-background/80 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <button
              onClick={() => scrollToSection('home')}
              className="flex items-center space-x-2 group"
              aria-label="Go to top"
            >
              <img
                src="/logo.jpg"
                alt="ROCKYLUXE"
                className="w-10 h-10 object-cover rounded ring-1 ring-primary/20 group-hover:ring-primary/40 transition-all"
              />
              <span className="text-primary font-bold text-xl hidden sm:inline tracking-wide">ROCKYLUXE</span>
            </button>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <button onClick={() => scrollToSection('shop')} className="text-foreground/90 hover:text-primary transition-colors font-medium">
                Shop
              </button>
              <button onClick={() => scrollToSection('about')} className="text-foreground/90 hover:text-primary transition-colors font-medium">
                About
              </button>
              <button onClick={() => scrollToSection('contact')} className="text-foreground/90 hover:text-primary transition-colors font-medium">
                Contact
              </button>
              <Link to="/admin" className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity font-medium">
                Admin
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(true)}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md text-primary hover:bg-primary/10 transition-colors"
              aria-label="Open menu"
              aria-expanded={isOpen}
              aria-controls="mobile-nav"
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
      </header>
    </>
  )
}

