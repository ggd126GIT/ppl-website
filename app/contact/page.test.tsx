import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import ContactPage from "./page"

describe("Contact page", () => {
  it("renders both the contact form and the discovery form", () => {
    render(<ContactPage />)
    expect(screen.getByRole("button", { name: /send message/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /request a consultation/i })).toBeInTheDocument()
  })
})
