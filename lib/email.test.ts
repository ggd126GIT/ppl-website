import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

const sendMock = vi.fn()

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: { send: sendMock },
  })),
}))

describe("sendEmail", () => {
  const originalApiKey = process.env.RESEND_API_KEY

  beforeEach(() => {
    sendMock.mockReset()
    process.env.RESEND_API_KEY = "test-key"
  })

  afterEach(() => {
    process.env.RESEND_API_KEY = originalApiKey
  })

  it("throws when RESEND_API_KEY is not set", async () => {
    delete process.env.RESEND_API_KEY
    const { sendEmail } = await import("./email")
    await expect(sendEmail({ to: "a@b.com", subject: "Hi", html: "<p>Hi</p>" })).rejects.toThrow(
      "RESEND_API_KEY is not set"
    )
  })

  it("calls resend.emails.send with the given input", async () => {
    sendMock.mockResolvedValue({ data: { id: "1" }, error: null })
    const { sendEmail } = await import("./email")
    await sendEmail({ to: "a@b.com", subject: "Hi", html: "<p>Hi</p>" })
    expect(sendMock).toHaveBeenCalledWith(
      expect.objectContaining({ to: "a@b.com", subject: "Hi", html: "<p>Hi</p>" })
    )
  })

  it("throws when Resend returns an error", async () => {
    sendMock.mockResolvedValue({ data: null, error: { message: "bad request" } })
    const { sendEmail } = await import("./email")
    await expect(sendEmail({ to: "a@b.com", subject: "Hi", html: "<p>Hi</p>" })).rejects.toThrow(
      "bad request"
    )
  })
})
