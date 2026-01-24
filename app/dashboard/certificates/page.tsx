"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Award, FileQuestion, BookOpen, CheckCircle } from "lucide-react"

export default function CertificatesPage() {
  // We set this to an empty array to simulate a new student account
  const certificates = [] 

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Certificates</h1>
        <p className="text-muted-foreground">Access and download your official PIIH achievement awards.</p>
      </div>

      {certificates.length > 0 ? (
        <div className="grid gap-4">
          {/* Certificate cards would go here once earned */}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Main Empty State Message */}
          <Card className="border-2 border-dashed bg-slate-50/50">
            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
              <div className="bg-slate-100 p-4 rounded-full mb-4">
                <Award className="h-12 w-12 text-slate-300" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900">No Certificates Found</h3>
              <p className="text-muted-foreground max-w-sm mt-2">
                You don't currently have any approved and completed certifications yet. 
                Complete your assigned modules to unlock them.
              </p>
            </CardContent>
          </Card>

          {/* Educational Section: How to earn them */}
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex gap-4 p-4 border rounded-lg bg-white shadow-sm">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">Finish Modules</p>
                <p className="text-xs text-muted-foreground">Complete 100% of your course content.</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 border rounded-lg bg-white shadow-sm">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <CheckCircle className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">Pass Assessments</p>
                <p className="text-xs text-muted-foreground">Achieve 70% or higher in final quizzes.</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 border rounded-lg bg-white shadow-sm">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <FileQuestion className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">Admin Approval</p>
                <p className="text-xs text-muted-foreground">The Registrar will verify and sign your award.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}