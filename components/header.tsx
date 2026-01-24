"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X, User, LogIn, LogOut } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { createSupabaseClient } from "@/lib/supabase"

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createSupabaseClient()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Initial session check
        const { data: { session } } = await supabase.auth.getSession()
        setUser(session?.user || null)

        // Listen for auth changes (login/logout) across the app
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
          setUser(newSession?.user || null)
          // If the user logs out from another tab/settings, refresh the UI
          if (event === 'SIGNED_OUT') {
            router.refresh()
          }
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
  }, [supabase, router])

  const handleLogout = async () => {
    try {
      // FIX: Added .auth to correctly call the signOut method
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      setUser(null)
      setIsMenuOpen(false)
      
      // Redirect to home and force a refresh to update all components
      router.push("/")
      router.refresh()
    } catch (error) {
      console.error("Logout error:", error)
      alert("Error logging out. Please try again.")
    }
  }

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)
  const isActive = (path: string) => pathname === path

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-bold text-[#000080]">PIIH</span>
              <span className="hidden text-sm font-medium text-muted-foreground lg:inline-block border-l pl-2">
                Pacific International Institute of Hospitality
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/" className={`text-sm font-medium transition-colors ${isActive("/") ? "text-primary" : "text-muted-foreground hover:text-primary"}`}>
              Home
            </Link>
            <Link href="/certifications" className={`text-sm font-medium transition-colors ${isActive("/certifications") ? "text-primary" : "text-muted-foreground hover:text-primary"}`}>
              Certifications
            </Link>
            <Link href="/#about" className="text-sm font-medium text-muted-foreground hover:text-primary">About</Link>
            <Link href="/#testimonials" className="text-sm font-medium text-muted-foreground hover:text-primary">Testimonials</Link>
            <Link href="/#contact" className="text-sm font-medium text-muted-foreground hover:text-primary">Contact</Link>

            <div className="h-6 w-px bg-slate-200 mx-2" />

            {!isLoading && (
              user ? (
                <div className="flex items-center space-x-3">
                  <Button variant="outline" size="sm" asChild className="gap-2">
                    <Link href="/dashboard">
                      <User className="h-4 w-4" /> Dashboard
                    </Link>
                  </Button>
                  <Button variant="ghost" onClick={handleLogout} size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50 gap-2">
                    <LogOut className="h-4 w-4" /> Logout
                  </Button>
                </div>
              ) : (
                <Button variant="outline" size="sm" asChild className="gap-2">
                  <Link href="/login">
                    <LogIn className="h-4 w-4" /> Login
                  </Link>
                </Button>
              )
            )}

            <Button className="bg-slate-900 text-white hover:bg-slate-800 shadow-sm" size="sm" asChild>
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
        <div className="md:hidden border-t bg-white animate-in slide-in-from-top-2">
          <div className="container mx-auto px-4 py-4 space-y-3">
            {["Home", "Certifications", "About", "Testimonials", "Contact"].map((item) => (
              <Link
                key={item}
                href={
                  item === "Home" ? "/" : 
                  item === "Certifications" ? "/certifications" : 
                  `/#${item.toLowerCase()}`
                }
                className="block py-2 text-base font-medium text-slate-600 hover:text-primary"
                onClick={() => setIsMenuOpen(false)}
              >
                {item}
              </Link>
            ))}
            <div className="pt-4 border-t space-y-3">
              {!user ? (
                <Button className="w-full justify-start" variant="outline" asChild onClick={() => setIsMenuOpen(false)}>
                  <Link href="/login"><LogIn className="h-4 w-4 mr-2" /> Login</Link>
                </Button>
              ) : (
                <>
                  <Button className="w-full justify-start" variant="outline" asChild onClick={() => setIsMenuOpen(false)}>
                    <Link href="/dashboard"><User className="h-4 w-4 mr-2" /> Dashboard</Link>
                  </Button>
                  <Button className="w-full justify-start text-red-600 hover:bg-red-50" variant="ghost" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" /> Logout
                  </Button>
                </>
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