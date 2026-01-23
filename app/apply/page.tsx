"use client" // This must be at the very top

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Footer from "@/components/footer"
import ApplicationForm from "@/components/application-form"
import { Suspense } from "react"
import { createSupabaseClient } from "@/lib/supabase"

export default function Apply() {
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const checkUser = async () => {
      const supabase = createSupabaseClient()
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        // If no user is logged in, send them to login page
        router.push("/login?message=Please log in to apply")
      } else {
        setIsAuthenticated(true)
        setIsLoading(false)
      }
    }

    checkUser()
  }, [router])

  // Show a loading state while we check the login status
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl font-medium text-navy-900">Checking authentication...</div>
      </div>
    )
  }


  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-grow">
        <div className="bg-slate-900 text-white py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl font-bold mb-4">Application Form</h1>
            <p className="text-xl max-w-3xl">
              Complete the form below to apply for certification programs at the Pacific International
              Institute of Hospitality.
            </p>
          </div>
        </div>
        <Suspense fallback={<div className="py-16 text-center">Loading application form...</div>}>
          <ApplicationForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}