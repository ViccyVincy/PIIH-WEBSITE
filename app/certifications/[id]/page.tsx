"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { Loader2, Award } from "lucide-react"
import Link from "next/link"

export default function CertificationsPage() {
  const [certifications, setCertifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [enrollingId, setEnrollingId] = useState<string | null>(null)

  const { toast } = useToast()
  const router = useRouter()

  // ✅ FIXED SUPABASE CLIENT
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    }
  )

  // 🔹 Load certifications
  useEffect(() => {
    const fetchCerts = async () => {
      const { data, error } = await supabase
        .from("certifications")
        .select("*")
        .order("price", { ascending: true })

      if (error) {
        console.error("Cert fetch error:", error)
      } else {
        setCertifications(data || [])
      }

      setLoading(false)
    }

    fetchCerts()
  }, [])

  // ✅ FULLY FIXED ENROLL HANDLER
  const handleEnroll = async (certId: string, certTitle: string) => {
    setEnrollingId(certId)

    try {
      // 🔐 Get authenticated user
      const { data, error } = await supabase.auth.getUser()

      console.log("Auth response:", data, error)

      if (error || !data?.user) {
        toast({
          title: "Login Required",
          description: "Please sign in to enroll.",
          variant: "destructive",
        })
        router.push("/login")
        return
      }

      const userId = data.user.id

      console.log("Sending enrollment:", {
        certificationId: certId,
        userId,
      })

      const response = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificationId: certId,
          userId,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Enrollment failed")
      }

      toast({
        title: "Success!",
        description: `Successfully enrolled in ${certTitle}`,
      })

      router.push("/dashboard/certifications")
    } catch (err: any) {
      toast({
        title: "Enrollment Failed",
        description: err.message,
        variant: "destructive",
      })
    } finally {
      setEnrollingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-blue-900 text-white py-12 mb-8">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold">Professional Certifications</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        {certifications.map((cert) => (
          <div
            key={cert.id}
            className="bg-white rounded-xl shadow border flex flex-col"
          >
            <div className="p-6 flex-grow">
              <div className="flex justify-between mb-4">
                <Award className="h-6 w-6 text-blue-600" />
                <Badge>{cert.level}</Badge>
              </div>

              <h3 className="text-xl font-bold mb-2">{cert.title}</h3>
              <p className="text-sm text-gray-600 mb-4">
                {cert.description}
              </p>
              <div className="text-2xl font-bold text-blue-600">
                ${cert.price}
              </div>
            </div>

            <div className="p-6 border-t flex gap-3">
              <Button asChild variant="outline" className="flex-1">
                <Link href={`/certifications/${cert.slug}`}>
                  Learn More
                </Link>
              </Button>

              <Button
                onClick={() => handleEnroll(cert.slug, cert.title)}
                disabled={enrollingId === cert.id}
                className="flex-1 bg-blue-600"
              >
                {enrollingId === cert.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Enroll Now"
                )}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
