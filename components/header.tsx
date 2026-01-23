"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X, User, LogIn } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { createSupabaseClient } from "@/lib/supabase"

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const supabase = createSupabaseClient()
        const { data: { session } } = await supabase.auth.getSession()
        setUser(session?.user || null)

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
          setUser(newSession?.user || null)
        })

        return () => {
          subscription.unsubscribe()
        }
      } catch (error) {
        console.error("Auth check error:", error)
      } finally {
        setIsLoading(false)
      }
    }
    checkAuth()
  }, [])

  const handleLogout = async () => {
    try {
      const supabase = createSupabaseClient()
      await supabase.signOut()
      setUser(null)
      router.push("/")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)
  const isActive = (path: string) => pathname === path

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <span className="text-xl font-bold text-[#000080]">PIIH</span>
              <span className="ml-2 hidden text-sm text-muted-foreground md:inline-block">
                Pacific International Institute of Hospitality
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/" className={`text-sm font-medium ${isActive("/") ? "text-primary" : "hover:text-primary"}`}>
              Home
            </Link>
            <Link href="/certifications" className={`text-sm font-medium ${isActive("/certifications") ? "text-primary" : "hover:text-primary"}`}>
              Certifications
            </Link>
            {/* UPDATED: Added /# for smooth scrolling to sections */}
            <Link href="/#about" className="text-sm font-medium hover:text-primary">About</Link>
            <Link href="/#testimonials" className="text-sm font-medium hover:text-primary">Testimonials</Link>
            <Link href="/#contact" className="text-sm font-medium hover:text-primary">Contact</Link>

            {!isLoading && (
              user ? (
                <div className="flex items-center space-x-3">
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/dashboard"><User className="h-4 w-4 mr-2" /> Dashboard</Link>
                  </Button>
                  <Button variant="ghost" onClick={handleLogout} size="sm">Logout</Button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/login"><LogIn className="h-4 w-4 mr-2" /> Login</Link>
                  </Button>
                </div>
              )
            )}

            <Button className="bg-slate-900 text-white hover:bg-slate-800" size="sm" asChild>
              <Link href="/apply">Apply Now</Link>
            </Button>
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={toggleMenu} aria-label="Toggle menu">
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden border-t bg-white">
          <div className="container mx-auto px-4 py-3 space-y-1">
            {["Home", "Certifications", "About", "Testimonials", "Contact"].map((item) => (
              <Link
                key={item}
                href={
                  item === "Home" ? "/" : 
                  item === "Certifications" ? "/certifications" : 
                  `/#${item.toLowerCase()}` // UPDATED: Correct path for anchors
                }
                className="block py-2 text-base font-medium text-slate-600"
                onClick={() => setIsMenuOpen(false)}
              >
                {item}
              </Link>
            ))}
            <div className="pt-4 space-y-2">
              {!user ? (
                <Button className="w-full" variant="outline" asChild onClick={() => setIsMenuOpen(false)}>
                  <Link href="/login">Login</Link>
                </Button>
              ) : (
                <Button className="w-full" variant="outline" asChild onClick={() => setIsMenuOpen(false)}>
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
              )}
              <Button className="w-full bg-slate-900 text-white" asChild onClick={() => setIsMenuOpen(false)}>
                <Link href="/apply">Apply Now</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}