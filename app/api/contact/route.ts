import { NextResponse } from "next/server"
import { sendEmail } from "@/lib/email"
import { isValidEmail } from "@/lib/validation"

export interface ContactPayload {
  firstName: string
  lastName: string
  companyName?: string
  designation?: string
  email: string
  phone?: string
  message: string
}

export async function POST(request: Request): Promise<Response> {
  const body = (await request.json()) as Partial<ContactPayload>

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
      <p><strong>Name:</strong> ${body.firstName} ${body.lastName}</p>
      <p><strong>Company:</strong> ${body.companyName ?? "-"}</p>
      <p><strong>Designation:</strong> ${body.designation ?? "-"}</p>
      <p><strong>Email:</strong> ${body.email}</p>
      <p><strong>Phone:</strong> ${body.phone ?? "-"}</p>
      <p><strong>Message:</strong> ${body.message}</p>
    `,
  })

  return NextResponse.json({ success: true })
}
