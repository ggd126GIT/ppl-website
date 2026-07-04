import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import ServicesPage from "./page"

describe("Services page", () => {
  it("renders a ServiceCard for every service and an IndustryGrid entry for every industry", () => {
    render(<ServicesPage />)
    expect(screen.getByRole("heading", { name: "Sales and Lead Generation" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Customer Support" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Technical Support" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Back-Office Support" })).toBeInTheDocument()
    expect(screen.getByText("Healthcare")).toBeInTheDocument()
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
  })
})
