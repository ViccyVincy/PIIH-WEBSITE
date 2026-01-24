"use client"

import { useEffect, useState } from "react"
import { createSupabaseClient } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CalendarIcon, Clock, Info, Plus } from "lucide-react"
import Link from "next/link"

export default function SchedulePage() {
  const [hasApprovedCourses, setHasApprovedCourses] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function checkEnrollment() {
      try {
        const supabase = createSupabaseClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) return

        // Check for approved applications
        const { data, error } = await supabase
          .from("applications")
          .select("status")
          .eq("user_id", user.id)
          .eq("status", "approved")

        if (data && data.length > 0) {
          setHasApprovedCourses(true)
        }
      } catch (error) {
        console.error("Error checking schedule:", error)
      } finally {
        setLoading(false)
      }
    }

    checkEnrollment()
  }, [])

  if (loading) return <div className="p-8 text-center text-muted-foreground">Checking schedule...</div>

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Academic Schedule</h1>
        <p className="text-muted-foreground">Manage your learning timeline.</p>
      </div>

      {!hasApprovedCourses ? (
        <Card className="border-dashed border-2 bg-slate-50/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <CalendarIcon className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No Scheduled Classes Yet</h3>
            <p className="text-muted-foreground max-w-sm mb-6">
              Your courses are still pending approval or you have not yet applied for any certification.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild variant="outline">
                <Link href="/dashboard/applications">View Application Status</Link>
              </Button>
              <Button asChild>
                <Link href="/apply">
                  <Plus className="mr-2 h-4 w-4" /> Start New Application
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            {/* This part will be populated once admin uploads real classes */}
            <p className="text-sm text-muted-foreground italic">
              Your schedule is being prepared by the Registrar Office.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}