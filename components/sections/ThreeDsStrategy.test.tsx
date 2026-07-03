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
})
