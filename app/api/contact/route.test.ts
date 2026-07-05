import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

vi.mock("@/lib/email", () => ({ sendEmail: vi.fn() }))

import { sendEmail } from "@/lib/email"
import { POST } from "./route"

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

const validBody = {
  firstName: "Jane",
  lastName: "Doe",
  companyName: "Acme",
  designation: "CTO",
  email: "jane@example.com",
  phone: "555-1234",
  message: "Hello there.",
}

describe("POST /api/contact", () => {
  const originalEnv = process.env.CONTACT_EMAIL

  beforeEach(() => {
    vi.mocked(sendEmail).mockReset()
    process.env.CONTACT_EMAIL = "sales@pplsolutionsinc.com"
  })

  afterEach(() => {
    process.env.CONTACT_EMAIL = originalEnv
  })

  it("returns 400 when required fields are missing", async () => {
    const response = await POST(makeRequest({ ...validBody, firstName: "" }))
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 400 when the email is invalid", async () => {
    const response = await POST(makeRequest({ ...validBody, email: "not-an-email" }))
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 500 when CONTACT_EMAIL is not configured", async () => {
    delete process.env.CONTACT_EMAIL
    const response = await POST(makeRequest(validBody))
    expect(response.status).toBe(500)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("sends the email and returns 200 on valid input", async () => {
    const response = await POST(makeRequest(validBody))
    expect(response.status).toBe(200)
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({ to: "sales@pplsolutionsinc.com", subject: expect.stringContaining("Jane Doe") })
    )
  })

  it("returns a fake success without sending email when the honeypot field is filled", async () => {
    const response = await POST(makeRequest({ ...validBody, hp: "http://spam.example" }))
    expect(response.status).toBe(200)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("escapes HTML special characters in the email body", async () => {
    const response = await POST(
      makeRequest({
        ...validBody,
        message: "Hello <b>there</b> & welcome",
      })
    )
    expect(response.status).toBe(200)
    const call = vi.mocked(sendEmail).mock.calls[0][0]
    expect(call.html).toContain("&lt;b&gt;")
    expect(call.html).toContain("&lt;/b&gt;")
    expect(call.html).toContain("&amp;")
    expect(call.html).not.toContain("<b>")
    expect(call.html).not.toContain("& welcome")
  })
})
