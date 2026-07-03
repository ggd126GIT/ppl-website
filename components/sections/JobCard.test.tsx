import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { JobCard } from "./JobCard"
import type { Job } from "@/data/jobs"

const job: Job = {
  id: "network-administrator",
  title: "Network Administrator",
  mode: "Hybrid",
  posted: "2026-07-01",
  closes: "2026-07-31",
  description: "Maintain and administer network infrastructure and security solutions.",
}

describe("JobCard", () => {
  it("renders title, mode, posted date, closing date, and description", () => {
    render(<JobCard job={job} />)
    expect(screen.getByRole("heading", { name: "Network Administrator" })).toBeInTheDocument()
    expect(screen.getByText("Hybrid")).toBeInTheDocument()
    expect(screen.getByText(/Posted:/)).toBeInTheDocument()
    expect(screen.getByText(/Closes:/)).toBeInTheDocument()
    expect(screen.getByText(job.description)).toBeInTheDocument()
  })

  it("omits the closing date line when closes is not set", () => {
    render(<JobCard job={{ ...job, closes: undefined }} />)
    expect(screen.queryByText(/Closes:/)).not.toBeInTheDocument()
  })

  it("links Apply to the apply form anchor", () => {
    render(<JobCard job={job} />)
    expect(screen.getByRole("link", { name: "Apply" })).toHaveAttribute("href", "#apply-form")
  })
})
