import { createClient } from "@supabase/supabase-js"
import { NextRequest, NextResponse } from "next/server"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // server-side key
)

export async function POST(request: NextRequest) {
  try {
    const { certificationId, userId } = await request.json()

    // ✅ Validate input
    if (!certificationId || !userId) {
      return NextResponse.json(
        { error: "Certification ID and User ID are required" },
        { status: 400 }
      )
    }

    // ✅ Insert enrollment
    const { error } = await supabase
      .from("user_enrollments")
      .insert([
        {
          certification_id: certificationId,
          user_id: userId,
        },
      ])

    if (error) {
      console.error("Supabase insert error:", error)
      return NextResponse.json(
        { error: "Failed to enroll" },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("Enroll API error:", err)
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    )
  }
}
