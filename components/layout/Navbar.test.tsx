import { describe, it, expect } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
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

  it("reveals a mobile menu with the same links when the toggle button is clicked", () => {
    render(<Navbar />)
    const toggle = screen.getByRole("button", { name: /open menu/i })
    expect(toggle).toHaveAttribute("aria-expanded", "false")

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute("aria-expanded", "true")
    const mobileMenu = screen.getByRole("list", { name: /mobile navigation/i })
    expect(within(mobileMenu).getByRole("link", { name: "Careers" })).toHaveAttribute("href", "/careers")
  })

  it("closes the mobile menu after a link is clicked", () => {
    render(<Navbar />)
    fireEvent.click(screen.getByRole("button", { name: /open menu/i }))
    const mobileMenu = screen.getByRole("list", { name: /mobile navigation/i })

    fireEvent.click(within(mobileMenu).getByRole("link", { name: "Careers" }))

    expect(screen.queryByRole("list", { name: /mobile navigation/i })).not.toBeInTheDocument()
  })
})
