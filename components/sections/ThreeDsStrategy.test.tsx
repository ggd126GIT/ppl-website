import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { ThreeDsStrategy } from "./ThreeDsStrategy"

describe("ThreeDsStrategy", () => {
  it("renders all three phases", () => {
    render(<ThreeDsStrategy />)
    expect(screen.getByText("Discover")).toBeInTheDocument()
    expect(screen.getByText("Design")).toBeInTheDocument()
    expect(screen.getByText("Deliver")).toBeInTheDocument()
  })

  it("renders an icon badge for each phase", () => {
    render(<ThreeDsStrategy />)
    expect(screen.getByRole("img", { name: "Discover icon" })).toBeInTheDocument()
    expect(screen.getByRole("img", { name: "Design icon" })).toBeInTheDocument()
    expect(screen.getByRole("img", { name: "Deliver icon" })).toBeInTheDocument()
  })
})
