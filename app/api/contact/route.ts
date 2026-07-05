import { NextResponse } from "next/server"
import { sendEmail } from "@/lib/email"
import { isValidEmail } from "@/lib/validation"
import { escapeHtml } from "@/lib/format"

export interface ContactPayload {
  firstName: string
  lastName: string
  companyName?: string
  designation?: string
  email: string
  phone?: string
  message: string
  hp?: string
}

export async function POST(request: Request): Promise<Response> {
  const body = (await request.json()) as Partial<ContactPayload>

  if (body.hp) {
    return NextResponse.json({ success: true })
  }
  if (!body.firstName || !body.lastName || !body.email || !body.message) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }
  if (!isValidEmail(body.email)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 })
  }

  const to = process.env.CONTACT_EMAIL
  if (!to) {
    return NextResponse.json({ error: "Server is not configured" }, { status: 500 })
  }

  await sendEmail({
    to,
    subject: `New contact form submission from ${body.firstName} ${body.lastName}`,
    html: `
      <p><strong>Name:</strong> ${escapeHtml(body.firstName)} ${escapeHtml(body.lastName)}</p>
      <p><strong>Company:</strong> ${escapeHtml(body.companyName ?? "-")}</p>
      <p><strong>Designation:</strong> ${escapeHtml(body.designation ?? "-")}</p>
      <p><strong>Email:</strong> ${escapeHtml(body.email)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(body.phone ?? "-")}</p>
      <p><strong>Message:</strong> ${escapeHtml(body.message)}</p>
    `,
  })

  return NextResponse.json({ success: true })
}
