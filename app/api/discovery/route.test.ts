import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

vi.mock("@/lib/email", () => ({ sendEmail: vi.fn() }))

import { sendEmail } from "@/lib/email"
import { POST } from "./route"

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/discovery", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

const validBody = {
  fullName: "Jane Doe",
  email: "jane@example.com",
  companyName: "Acme",
  phone: "555-1234",
  message: "Interested in outsourcing.",
}

describe("POST /api/discovery", () => {
  const originalEnv = process.env.SALES_EMAIL

  beforeEach(() => {
    vi.mocked(sendEmail).mockReset()
    process.env.SALES_EMAIL = "sales@pplsolutionsinc.com"
  })

  afterEach(() => {
    process.env.SALES_EMAIL = originalEnv
  })

  it("returns 400 when fullName is missing", async () => {
    const response = await POST(makeRequest({ ...validBody, fullName: "" }))
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 400 when the email is invalid", async () => {
    const response = await POST(makeRequest({ ...validBody, email: "not-an-email" }))
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 500 when SALES_EMAIL is not configured", async () => {
    delete process.env.SALES_EMAIL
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
})
