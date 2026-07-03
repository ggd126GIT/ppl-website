import { describe, it, expect } from "vitest"
import { jobs } from "./jobs"

describe("jobs data", () => {
  it("has at least one job, each with required fields and a valid mode", () => {
    expect(jobs.length).toBeGreaterThan(0)
    for (const job of jobs) {
      expect(job.id).toBeTruthy()
      expect(job.title).toBeTruthy()
      expect(["Hybrid", "Remote", "On-site"]).toContain(job.mode)
      expect(job.posted).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(job.description).toBeTruthy()
    }
  })

  it("has no duplicate ids", () => {
    const ids = jobs.map((j) => j.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
