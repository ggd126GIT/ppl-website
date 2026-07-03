import { describe, it, expect } from "vitest"
import { industries } from "./industries"

describe("industries data", () => {
  it("has exactly 6 industries, each with required fields", () => {
    expect(industries).toHaveLength(6)
    for (const industry of industries) {
      expect(industry.id).toBeTruthy()
      expect(industry.name).toBeTruthy()
      expect(industry.icon).toMatch(/^\/images\/icons\//)
    }
  })
})
