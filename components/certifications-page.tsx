"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Award,
  Anchor,
  Users,
  Briefcase,
  LineChart,
  GraduationCap,
  UserCheck,
  Search,
  Code,
  Heart,
  Building,
  Loader2,
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { createSupabaseClient } from "@/lib/supabase"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function CertificationsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [priceFilter, setPriceFilter] = useState("all")
  const [levelFilter, setLevelFilter] = useState("all")
  const [isLoading, setIsLoading] = useState(true)
  const [certifications, setCertifications] = useState<any[]>([])
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([])
  const [enrollingId, setEnrollingId] = useState<string | null>(null)
  
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    const fetchCertifications = async () => {
      try {
        setIsLoading(true)
        const supabase = createSupabaseClient()
        const { data: { session } } = await supabase.auth.getSession()

        const { data, error } = await supabase
          .from("certifications")
          .select("*")
          .order("category")
          .order("title")

        if (error) throw error
        setCertifications(data || [])

        if (session) {
          const { data: enrollments } = await supabase
            .from("user_enrollments")
            .select("certification_id")
            .eq("user_id", session.user.id)
          
          if (enrollments) {
            setEnrolledCourseIds(enrollments.map((e) => e.certification_id))
          }
        }
      } catch (error) {
        console.error("Error:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchCertifications()
  }, [])

  const handleEnroll = (certification: any) => {
    setEnrollingId(certification.id)
    const programName = encodeURIComponent(certification.title)
    router.push(`/apply?program=${programName}`)
    setTimeout(() => setEnrollingId(null), 1000)
  }

  const filterCertifications = (certs: any[]) => {
    return certs.filter((cert) => {
      const matchesSearch = cert.title.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesPrice = priceFilter === "all" || 
        (priceFilter === "under100" && cert.price < 100) ||
        (priceFilter === "100to150" && cert.price >= 100 && cert.price <= 150) ||
        (priceFilter === "over150" && cert.price > 150)
      const matchesLevel = levelFilter === "all" || cert.level === levelFilter
      return matchesSearch && matchesPrice && matchesLevel
    })
  }

  const certificationsByCategory = certifications.reduce((acc: any, cert) => {
    if (!acc[cert.category]) acc[cert.category] = []
    acc[cert.category].push(cert)
    return acc
  }, {})

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <section className="py-12 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="bg-white p-6 rounded-lg shadow-sm mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input 
            placeholder="Search..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
          <Select value={priceFilter} onValueChange={setPriceFilter}>
            <SelectTrigger><SelectValue placeholder="Price" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Prices</SelectItem>
              <SelectItem value="under100">Under $100</SelectItem>
            </SelectContent>
          </Select>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger><SelectValue placeholder="Level" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue="all">
          <TabsList className="mb-8">
            <TabsTrigger value="all">All</TabsTrigger>
            {Object.keys(certificationsByCategory).map(cat => (
              <TabsTrigger key={cat} value={cat}>{cat}</TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {filterCertifications(certifications).map((cert) => (
                <CertificationCard
                  key={cert.id}
                  cert={cert}
                  isEnrolled={enrolledCourseIds.includes(cert.id)}
                  onEnroll={() => handleEnroll(cert)}
                  isEnrolling={enrollingId === cert.id}
                />
              ))}
            </div>
          </TabsContent>

          {Object.keys(certificationsByCategory).map(cat => (
            <TabsContent key={cat} value={cat}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {filterCertifications(certificationsByCategory[cat]).map((cert) => (
                  <CertificationCard
                    key={cert.id}
                    cert={cert}
                    isEnrolled={enrolledCourseIds.includes(cert.id)}
                    onEnroll={() => handleEnroll(cert)}
                    isEnrolling={enrollingId === cert.id}
                  />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  )
}

function CertificationCard({ cert, isEnrolled, onEnroll, isEnrolling }: any) {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <Anchor className="h-8 w-8 text-amber-500 mb-2" />
        <CardTitle>{cert.title}</CardTitle>
        <CardDescription>
          <Badge className="mb-2">{cert.level}</Badge>
          <div className="text-lg font-bold text-amber-600">${cert.price}</div>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow text-sm text-gray-600">
        {cert.description}
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button variant="outline" asChild className="flex-1">
          {/* ✅ FIXED: Changed cert.slug to cert.id to match your detail page route */}
          <Link href={`/certifications/${cert.id}`}>Learn More</Link>
        </Button>
        <Button 
          className="flex-1 bg-blue-600 text-white" 
          onClick={onEnroll}
          disabled={isEnrolling}
        >
          {isEnrolling ? <Loader2 className="animate-spin h-4 w-4" /> : "Enroll Now"}
        </Button>
      </CardFooter>
    </Card>
  )
}