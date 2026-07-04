import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import Home from "./page"

describe("Home page", () => {
  it("renders the hero, 3Ds, 3Es, and discovery form sections", () => {
    render(<Home />)
    expect(screen.getByRole("heading", { name: "Power your business with .ppl" })).toBeInTheDocument()
    expect(screen.getByText("The 3Ds Framework")).toBeInTheDocument()
    expect(screen.getByText("The 3E's Advantage")).toBeInTheDocument()
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
  })
})
