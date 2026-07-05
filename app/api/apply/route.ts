import { NextResponse } from "next/server"
import { sendEmail } from "@/lib/email"
import { isValidEmail, isValidCvFile } from "@/lib/validation"
import { escapeHtml } from "@/lib/format"

export async function POST(request: Request): Promise<Response> {
  const formData = await request.formData()

  const firstName = formData.get("firstName")
  const lastName = formData.get("lastName")
  const email = formData.get("email")
  const position = formData.get("position")
  const cv = formData.get("cv")
  const hp = formData.get("hp")

  if (hp) {
    return NextResponse.json({ success: true })
  }
  if (
    typeof firstName !== "string" ||
    !firstName ||
    typeof lastName !== "string" ||
    !lastName ||
    typeof email !== "string" ||
    typeof position !== "string" ||
    !position
  ) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 })
  }
  if (!(cv instanceof File) || cv.size === 0) {
    return NextResponse.json({ error: "A CV file is required" }, { status: 400 })
  }
  if (!isValidCvFile(cv)) {
    return NextResponse.json({ error: "CV must be pdf, doc, docx, jpg, or png and under 2MB" }, { status: 400 })
  }

  const to = process.env.HR_EMAIL
  if (!to) {
    return NextResponse.json({ error: "Server is not configured" }, { status: 500 })
  }

  const cvBuffer = Buffer.from(await cv.arrayBuffer())

  await sendEmail({
    to,
    subject: `New job application from ${firstName} ${lastName} — ${position}`,
    html: `
      <p><strong>Name:</strong> ${escapeHtml(firstName)} ${escapeHtml(lastName)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Position:</strong> ${escapeHtml(position)}</p>
    `,
    attachments: [{ filename: cv.name, content: cvBuffer }],
  })

  return NextResponse.json({ success: true })
}
