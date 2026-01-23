"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { useRouter, useParams } from "next/navigation" // ✅ Added useParams
import { Loader2, Award, ArrowLeft, CheckCircle } from "lucide-react"
import Link from "next/link"

export default function CertificationDetailsPage() {
  const [cert, setCert] = useState<any>(null) // ✅ Changed to single object
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)

  const { toast } = useToast()
  const router = useRouter()
  const params = useParams() // ✅ Get the ID from the URL bar

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    const fetchCert = async () => {
      // ✅ Only fetch the ONE certification that matches the ID in the URL
      const { data, error } = await supabase
        .from("certifications")
        .select("*")
        .eq("id", params.id)
        .single()

      if (error) {
        console.error("Fetch error:", error)
        toast({ title: "Error", description: "Certification not found", variant: "destructive" })
      } else {
        setCert(data)
      }
      setLoading(false)
    }

    if (params.id) fetchCert()
  }, [params.id])

  const handleEnroll = async () => {
    setEnrolling(true)
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()

      if (authError || !user) {
        toast({ title: "Login Required", description: "Please sign in to enroll.", variant: "destructive" })
        router.push("/login")
        return
      }

      const response = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ certificationId: cert.id, userId: user.id }),
      })

      if (!response.ok) throw new Error("Enrollment failed")

      toast({ title: "Success!", description: `Enrolled in ${cert.title}` })
      router.push("/dashboard/certifications")
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setEnrolling(false)
    }
  }

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>
  if (!cert) return <div className="text-center py-20">Certification not found. <Link href="/certifications" className="text-blue-600">Go back</Link></div>

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-blue-900 text-white py-16 mb-8">
        <div className="container mx-auto px-4">
          <Link href="/certifications" className="text-blue-200 hover:text-white flex items-center mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Certifications
          </Link>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <Badge className="mb-4 bg-blue-700">{cert.level}</Badge>
              <h1 className="text-4xl font-bold">{cert.title}</h1>
            </div>
            <div className="bg-white/10 p-6 rounded-xl backdrop-blur-md">
              <div className="text-sm text-blue-200 mb-1">Course Fee</div>
              <div className="text-3xl font-bold">${cert.price}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-8 rounded-xl shadow-sm border">
              <h2 className="text-2xl font-bold mb-4">About this Certification</h2>
              <p className="text-gray-600 leading-relaxed">{cert.description}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border sticky top-24">
              <Button onClick={handleEnroll} disabled={enrolling} className="w-full bg-blue-600 h-12 text-lg">
                {enrolling ? <Loader2 className="h-5 w-5 animate-spin" /> : "Enroll Now"}
              </Button>
              <p className="text-center text-xs text-gray-500 mt-4">
                Secure payment and instant access upon enrollment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}