"use client"

import { useEffect, useState } from "react"
import { createSupabaseClient } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, CheckCircle, XCircle, FileText, Plus } from "lucide-react"
import Link from "next/link"

interface Application {
  id: string
  program_name: string
  status: "pending" | "approved" | "rejected"
  created_at: string
  program_category: string
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchApplications() {
      try {
        const supabase = createSupabaseClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) return

        const { data, error } = await supabase
          .from("applications")
          .select("id, program_name, status, created_at, program_category")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })

        if (error) throw error
        setApplications(data || [])
      } catch (error) {
        console.error("Error:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchApplications()
  }, [])

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      approved: "bg-green-100 text-green-800 border-green-200",
      rejected: "bg-red-100 text-red-800 border-red-200",
    }
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${variants[status] || "bg-gray-100"} capitalize`}>
        {status}
      </span>
    )
  }

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading your applications...</div>

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Applications</h1>
          <p className="text-muted-foreground">Track and manage your certification progress.</p>
        </div>
        <Button asChild>
          <Link href="/apply">
            <Plus className="mr-2 h-4 w-4" /> New Application
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Application History</CardTitle>
          <CardDescription>View the status of your submitted programs.</CardDescription>
        </CardHeader>
        <CardContent>
          {applications.length > 0 ? (
            <div className="relative overflow-x-auto border rounded-lg">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Program</th>
                    <th className="px-6 py-3 font-semibold">Category</th>
                    <th className="px-6 py-3 font-semibold">Date Applied</th>
                    <th className="px-6 py-3 font-semibold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-foreground">{app.program_name}</td>
                      <td className="px-6 py-4 text-muted-foreground">{app.program_category}</td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {new Date(app.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-center">{getStatusBadge(app.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-16">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground opacity-20" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">No applications yet</h3>
              <p className="text-muted-foreground max-w-xs mx-auto">Start your professional journey today by applying for a certification.</p>
              <Button asChild variant="outline" className="mt-6">
                <Link href="/apply">Apply Now</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}