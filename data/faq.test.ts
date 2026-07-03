import { describe, it, expect } from "vitest"
import { faq } from "./faq"

describe("faq data", () => {
  it("has exactly 6 questions, each with a non-empty answer", () => {
    expect(faq).toHaveLength(6)
    for (const item of faq) {
      expect(item.question).toBeTruthy()
      expect(item.answer).toBeTruthy()
    }
  })
})
