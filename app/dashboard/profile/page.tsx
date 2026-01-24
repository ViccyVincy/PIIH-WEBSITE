"use client"

import { useEffect, useState } from "react"
import { createSupabaseClient } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, Mail, ShieldCheck, Camera, Loader2, FileText, Download } from "lucide-react"

export default function ProfilePage() {
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState<any>(null)
  const [isUploading, setIsUploading] = useState(false)

  const supabase = createSupabaseClient()

  useEffect(() => {
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setUserData(user)
      setLoading(false)
    }
    getProfile()
  }, [])

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("No user found")

      const fileExt = file.name.split('.').pop()
      const filePath = `${user.id}/avatar.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl }
      })

      if (updateError) throw updateError

      setUserData({ ...userData, user_metadata: { ...userData.user_metadata, avatar_url: publicUrl } })
      alert("Profile photo updated successfully!")

    } catch (error: any) {
      console.error("Upload error:", error.message)
      alert("Error uploading photo: " + error.message)
    } finally {
      setIsUploading(false)
    }
  }

  const fullName = userData?.user_metadata?.full_name || 
                   userData?.user_metadata?.display_name || 
                   userData?.email?.split('@')[0]

  const handleUpdateClick = () => {
    alert("To ensure academic integrity, profile name changes must be requested through the Registrar Office. Please email registrar@pacificinternationalinstituteofhospitality.com")
  }

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading profile...</div>

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header - Hidden during print */}
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Student Profile</h1>
          <p className="text-muted-foreground">Your official academic identity.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Sidebar */}
        <Card className="md:col-span-1 border-primary/20 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <div className="relative group">
                <div className="h-32 w-32 rounded-full bg-slate-100 flex items-center justify-center mb-4 border-2 border-dashed border-slate-300 overflow-hidden shadow-inner">
                  {userData?.user_metadata?.avatar_url ? (
                    <img src={userData.user_metadata.avatar_url} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-16 w-16 text-slate-400" />
                  )}
                </div>
                {/* Photo Upload Trigger - Hidden during print */}
                <label className="absolute bottom-4 right-0 p-2 bg-primary text-white rounded-full cursor-pointer hover:scale-110 transition-transform shadow-lg print:hidden">
                  <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} disabled={isUploading} />
                  {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                </label>
              </div>
              
              <h3 className="text-xl font-bold capitalize tracking-tight">{fullName}</h3>
              <p className="text-sm text-muted-foreground mb-4">{userData?.email}</p>
              
              <div className="w-full pt-4 border-t border-slate-100">
                <div className="flex justify-between text-sm py-1">
                  <span className="text-muted-foreground">Status</span>
                  <span className="text-green-600 font-semibold flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" /> Active Student
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Form */}
        <Card className="md:col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle>Official Information</CardTitle>
            <CardDescription>Verified student data for PIIH records.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-2">
                <Label className="text-xs uppercase text-muted-foreground font-bold">Full Name (as it appears on ID)</Label>
                <Input value={fullName} disabled className="bg-slate-50/50 capitalize font-medium cursor-not-allowed" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs uppercase text-muted-foreground font-bold">Email Address</Label>
                  <Input value={userData?.email || ""} disabled className="bg-slate-50/50 cursor-not-allowed" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs uppercase text-muted-foreground font-bold">Student ID Number</Label>
                  <Input value={userData?.id?.slice(0, 13).toUpperCase() || ""} disabled className="bg-slate-50/50 font-mono text-xs cursor-not-allowed" />
                </div>
              </div>
            </div>
            
            {/* Buttons - Hidden during print */}
            <div className="pt-6 border-t flex flex-col sm:flex-row gap-3 print:hidden">
              <Button 
                onClick={handleUpdateClick} 
                className="w-full sm:flex-1 h-11"
              >
                Request Profile Update
              </Button>
              <Button 
                variant="outline" 
                onClick={() => window.print()} 
                className="w-full sm:flex-1 h-11 flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Download Student ID
              </Button>
            </div>
            
            {/* Professional Footer for Print Mode */}
            <div className="hidden print:block pt-10 text-center text-[10px] text-slate-400">
              <p>Pacific International Institute of Hospitality - Official Student Record</p>
              <p>Verified on {new Date().toLocaleDateString()}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}