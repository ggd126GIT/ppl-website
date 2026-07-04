import { describe, it, expect } from "vitest"
import { isValidEmail, isValidCvFile, ALLOWED_CV_TYPES, MAX_CV_SIZE_BYTES } from "./validation"

describe("isValidEmail", () => {
  it("accepts well-formed addresses", () => {
    expect(isValidEmail("person@example.com")).toBe(true)
  })

  it("rejects addresses without an @ or domain", () => {
    expect(isValidEmail("not-an-email")).toBe(false)
    expect(isValidEmail("person@")).toBe(false)
    expect(isValidEmail("")).toBe(false)
  })
})

describe("isValidCvFile", () => {
  it("accepts an allowed type under the size limit", () => {
    expect(isValidCvFile({ type: "application/pdf", size: 1024 })).toBe(true)
  })

  it("rejects a disallowed type", () => {
    expect(isValidCvFile({ type: "text/plain", size: 1024 })).toBe(false)
  })

  it("rejects a file over the size limit", () => {
    expect(isValidCvFile({ type: "application/pdf", size: MAX_CV_SIZE_BYTES + 1 })).toBe(false)
  })

  it("exposes pdf, doc, docx, jpg, and png as allowed types", () => {
    expect(ALLOWED_CV_TYPES).toContain("application/pdf")
    expect(ALLOWED_CV_TYPES).toContain("application/msword")
    expect(ALLOWED_CV_TYPES).toContain(
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
    expect(ALLOWED_CV_TYPES).toContain("image/jpeg")
    expect(ALLOWED_CV_TYPES).toContain("image/png")
  })
})
