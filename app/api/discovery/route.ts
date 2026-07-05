import { NextResponse } from "next/server"
import { sendEmail } from "@/lib/email"
import { isValidEmail } from "@/lib/validation"
import { escapeHtml } from "@/lib/format"

export interface DiscoveryPayload {
  fullName: string
  email: string
  companyName?: string
  phone?: string
  message: string
  hp?: string
}

export async function POST(request: Request): Promise<Response> {
  const body = (await request.json()) as Partial<DiscoveryPayload>

  if (body.hp) {
    return NextResponse.json({ success: true })
  }
  if (!body.fullName || !body.email || !body.message) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }
  if (!isValidEmail(body.email)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 })
  }

  const to = process.env.SALES_EMAIL
  if (!to) {
    return NextResponse.json({ error: "Server is not configured" }, { status: 500 })
  }

  await sendEmail({
    to,
    subject: `New discovery call request from ${body.fullName}`,
    html: `
      <p><strong>Name:</strong> ${escapeHtml(body.fullName)}</p>
      <p><strong>Company:</strong> ${escapeHtml(body.companyName ?? "-")}</p>
      <p><strong>Email:</strong> ${escapeHtml(body.email)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(body.phone ?? "-")}</p>
      <p><strong>Message:</strong> ${escapeHtml(body.message)}</p>
    `,
  })

  return NextResponse.json({ success: true })
}
