import { describe, it, expect } from "vitest"
import { team } from "./team"

describe("team data", () => {
  it("has exactly 5 leadership members, each with required fields", () => {
    expect(team).toHaveLength(5)
    for (const member of team) {
      expect(member.name).toBeTruthy()
      expect(member.role).toBeTruthy()
      expect(member.photo).toMatch(/^\/images\/team\//)
    }
  })

  it("includes the two co-founders", () => {
    const names = team.map((m) => m.name)
    expect(names).toContain("Joey Lianko")
    expect(names).toContain("Tina Loneza")
  })
})
