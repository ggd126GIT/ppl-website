import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { IndustryGrid } from "./IndustryGrid"
import type { Industry } from "@/data/industries"

const industries: Industry[] = [
  { id: "healthcare", name: "Healthcare", icon: "/images/icons/healthcare.svg" },
  { id: "mortgage", name: "Mortgage", icon: "/images/icons/mortgage.svg" },
]

describe("IndustryGrid", () => {
  it("renders a name for every industry", () => {
    render(<IndustryGrid industries={industries} />)
    expect(screen.getByText("Healthcare")).toBeInTheDocument()
    expect(screen.getByText("Mortgage")).toBeInTheDocument()
  })
})
