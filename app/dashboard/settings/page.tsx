"use client"

import { useState, useEffect } from "react"
import { createSupabaseClient } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Lock, Bell, Trash2, Globe, Loader2, CheckCircle2 } from "lucide-react"

export default function SettingsPage() {
  const [isResetting, setIsResetting] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeactivating, setIsDeactivating] = useState(false)
  const [newPassword, setNewPassword] = useState("")
  const [isResetMode, setIsResetMode] = useState(false)
  const [userTimezone, setUserTimezone] = useState("Detecting...")

  const supabase = createSupabaseClient()

  useEffect(() => {
    // 1. Detect if the user arrived from a password reset email
    if (typeof window !== "undefined" && window.location.search.includes("reset=true")) {
      setIsResetMode(true)
    }
    
    // 2. Automatically detect user's local timezone
    try {
      const detectedZone = Intl.DateTimeFormat().resolvedOptions().timeZone
      setUserTimezone(detectedZone)
    } catch (e) {
      setUserTimezone("Nairobi (Default)")
    }
  }, [])

  const handlePasswordResetRequest = async () => {
    setIsResetting(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user?.email) throw new Error("No user email found")

      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}/dashboard/settings?reset=true`,
      })

      if (error) throw error
      alert("A secure password reset link has been sent to: " + user.email)
    } catch (error: any) {
      alert("Error: " + error.message)
    } finally {
      setIsResetting(false)
    }
  }

  const handleUpdatePassword = async () => {
    if (newPassword.length < 6) {
      alert("Password must be at least 6 characters.")
      return
    }
    setIsUpdating(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error
      
      alert("Password updated successfully!")
      setNewPassword("")
      setIsResetMode(false)
      window.history.replaceState({}, '', window.location.pathname)
    } catch (error: any) {
      alert("Update failed: " + error.message)
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Settings</h1>

      <div className="grid gap-6">
        {/* Security Section */}
        <Card className={isResetMode ? "border-green-500 shadow-md ring-1 ring-green-500/20" : ""}>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              <CardTitle>Security</CardTitle>
            </div>
            <CardDescription>
              {isResetMode ? "You're authorized to set a new password." : "Manage your account credentials."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!isResetMode ? (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg bg-slate-50/50 gap-4">
                <div>
                  <p className="font-semibold text-sm">Update Password</p>
                  <p className="text-xs text-muted-foreground">We will send a secure link to your email.</p>
                </div>
                <Button variant="outline" onClick={handlePasswordResetRequest} disabled={isResetting}>
                  {isResetting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Send Reset Email
                </Button>
              </div>
            ) : (
              <div className="space-y-4 p-4 border rounded-lg bg-green-50/30 border-green-100">
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Input 
                      id="new-password"
                      type="password" 
                      placeholder="Enter new password" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="flex-1 bg-white"
                    />
                    <Button onClick={handleUpdatePassword} disabled={isUpdating}>
                      {isUpdating ? "Saving..." : "Save New Password"}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Language & Region */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              <CardTitle>Language & Region</CardTitle>
            </div>
            <CardDescription>Based on your current browser settings.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase">System Language</Label>
              <div className="p-3 border rounded-md bg-slate-50 text-sm font-medium">English (UK)</div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase">Local Timezone</Label>
              <div className="p-3 border rounded-md bg-slate-50 text-sm font-medium flex items-center gap-2">
                <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
                {userTimezone}
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Sign Out / Deactivate */}
        <Card className="border-red-100 bg-red-50/10">
          <CardHeader>
            <div className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              <CardTitle>Account Management</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" onClick={() => {
              if(confirm("Are you sure you want to sign out?")) {
                supabase.auth.signOut().then(() => window.location.href = "/");
              }
            }}>
              Sign Out from All Devices
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}