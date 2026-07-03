import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Navbar } from "./Navbar"

describe("Navbar", () => {
  it("renders a link to every top-level page", () => {
    render(<Navbar />)
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/")
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about")
    expect(screen.getByRole("link", { name: "Services" })).toHaveAttribute("href", "/services")
    expect(screen.getByRole("link", { name: "Careers" })).toHaveAttribute("href", "/careers")
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact")
    expect(screen.getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "/resources/faq")
  })
})
