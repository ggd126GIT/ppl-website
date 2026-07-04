import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import CareersPage from "./page"
import { jobs } from "@/data/jobs"

describe("Careers page", () => {
  it("renders a JobCard for every job and the ApplyForm", () => {
    render(<CareersPage />)
    for (const job of jobs) {
      expect(screen.getByRole("heading", { name: job.title })).toBeInTheDocument()
    }
    expect(screen.getByLabelText(/cv/i)).toBeInTheDocument()
  })
})
