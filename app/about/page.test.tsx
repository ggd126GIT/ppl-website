import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import AboutPage from "./page"

describe("About page", () => {
  it("renders the hero and a LeadershipCard for every team member", () => {
    render(<AboutPage />)
    expect(
      screen.getByRole("heading", { name: "Outstanding solutions delivered by amazing PEOPLE" })
    ).toBeInTheDocument()
    expect(screen.getByText("Joey Lianko")).toBeInTheDocument()
    expect(screen.getByText("Tina Loneza")).toBeInTheDocument()
    expect(screen.getByText("Roschelle Del Rosario")).toBeInTheDocument()
    expect(screen.getByText("Rafael Dayalo")).toBeInTheDocument()
    expect(screen.getByText("Karen Clarissa Porras")).toBeInTheDocument()
  })
})
