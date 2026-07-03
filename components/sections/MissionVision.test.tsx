import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { MissionVision } from "./MissionVision"

describe("MissionVision", () => {
  it("renders Mission and Vision headings and all 7 core values", () => {
    render(<MissionVision />)
    expect(screen.getByRole("heading", { name: "Mission" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Vision" })).toBeInTheDocument()
    for (const value of ["Respect", "Collaboration", "Innovation", "Customer Focus", "Excellence", "Agility", "Integrity"]) {
      expect(screen.getByText(value)).toBeInTheDocument()
    }
  })
})
