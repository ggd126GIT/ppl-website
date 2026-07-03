import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { SectionHeader } from "./SectionHeader"

describe("SectionHeader", () => {
  it("renders the title", () => {
    render(<SectionHeader title="Our Services" />)
    expect(screen.getByRole("heading", { name: "Our Services" })).toBeInTheDocument()
  })

  it("renders the eyebrow and subtitle when provided", () => {
    render(<SectionHeader eyebrow="What we do" title="Our Services" subtitle="Tailored solutions" />)
    expect(screen.getByText("What we do")).toBeInTheDocument()
    expect(screen.getByText("Tailored solutions")).toBeInTheDocument()
  })
})
