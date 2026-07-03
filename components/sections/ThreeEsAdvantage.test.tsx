import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { ThreeEsAdvantage } from "./ThreeEsAdvantage"

describe("ThreeEsAdvantage", () => {
  it("renders all three advantages", () => {
    render(<ThreeEsAdvantage />)
    expect(screen.getByText("Economical")).toBeInTheDocument()
    expect(screen.getByText("Efficient & Effective")).toBeInTheDocument()
    expect(screen.getByText("Evolving & Elevating")).toBeInTheDocument()
  })
})
