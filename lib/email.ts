import { Resend } from "resend"

export interface EmailAttachment {
  filename: string
  content: Buffer
}

export interface SendEmailInput {
  to: string
  subject: string
  html: string
  attachments?: EmailAttachment[]
}

export async function sendEmail(input: SendEmailInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not set")
  }

  const resend = new Resend(apiKey)
  const { error } = await resend.emails.send({
    from: "PPL Website <no-reply@pplsolutionsinc.com>",
    to: input.to,
    subject: input.subject,
    html: input.html,
    attachments: input.attachments,
  })

  if (error) {
    throw new Error(error.message)
  }
}
