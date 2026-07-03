import { describe, it, expect } from "vitest"
import { services } from "./services"

describe("services data", () => {
  it("has exactly 4 services, each with required fields", () => {
    expect(services).toHaveLength(4)
    for (const service of services) {
      expect(service.id).toBeTruthy()
      expect(service.title).toBeTruthy()
      expect(service.description).toBeTruthy()
      expect(service.icon).toMatch(/^\/images\/icons\//)
    }
  })

  it("has no duplicate ids", () => {
    const ids = services.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
