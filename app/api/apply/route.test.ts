import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

vi.mock("@/lib/email", () => ({ sendEmail: vi.fn() }))

import { sendEmail } from "@/lib/email"
import { POST } from "./route"

function makeFormDataRequest(fields: Record<string, string>, file?: File) {
  const formData = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    formData.set(key, value)
  }
  if (file) {
    formData.set("cv", file)
  }
  const request = new Request("http://localhost/api/apply", { method: "POST" })
  // Override the formData method to return our FormData immediately
  Object.defineProperty(request, "formData", {
    value: async () => formData,
    configurable: true,
  })
  return request
}

function makeFile(name: string, type: string, sizeBytes: number) {
  const buffer = new Uint8Array(sizeBytes)
  const file = new File([buffer], name, { type })
  // Add arrayBuffer method for jsdom compatibility
  Object.defineProperty(file, "arrayBuffer", {
    value: async () => buffer.buffer,
    configurable: true,
  })
  return file
}

const validFields = { firstName: "Jane", lastName: "Doe", email: "jane@example.com", position: "network-administrator" }

describe("POST /api/apply", () => {
  const originalEnv = process.env.HR_EMAIL

  beforeEach(() => {
    vi.mocked(sendEmail).mockReset()
    process.env.HR_EMAIL = "hr@pplsolutionsinc.com"
  })

  afterEach(() => {
    process.env.HR_EMAIL = originalEnv
  })

  it("returns 400 when required fields are missing", async () => {
    const response = await POST(
      makeFormDataRequest({ ...validFields, firstName: "" }, makeFile("cv.pdf", "application/pdf", 1024))
    )
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 400 when no CV file is attached", async () => {
    const response = await POST(makeFormDataRequest(validFields))
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 400 when the CV type is not allowed", async () => {
    const response = await POST(makeFormDataRequest(validFields, makeFile("cv.txt", "text/plain", 1024)))
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 400 when the CV exceeds 2MB", async () => {
    const response = await POST(
      makeFormDataRequest(validFields, makeFile("cv.pdf", "application/pdf", 3 * 1024 * 1024))
    )
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 500 when HR_EMAIL is not configured", async () => {
    delete process.env.HR_EMAIL
    const response = await POST(makeFormDataRequest(validFields, makeFile("cv.pdf", "application/pdf", 1024)))
    expect(response.status).toBe(500)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("sends the email with the CV attached and returns 200 on valid input", async () => {
    const response = await POST(makeFormDataRequest(validFields, makeFile("cv.pdf", "application/pdf", 1024)))
    expect(response.status).toBe(200)
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "hr@pplsolutionsinc.com",
        attachments: [expect.objectContaining({ filename: "cv.pdf" })],
      })
    )
  })

  it("returns a fake success without sending email when the honeypot field is filled", async () => {
    const response = await POST(
      makeFormDataRequest({ ...validFields, hp: "http://spam.example" }, makeFile("cv.pdf", "application/pdf", 1024))
    )
    expect(response.status).toBe(200)
    expect(sendEmail).not.toHaveBeenCalled()
  })
})
