import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { Button } from "./Button"

describe("Button", () => {
  it("renders as a button and fires onClick", () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Click me</Button>)
    fireEvent.click(screen.getByRole("button", { name: "Click me" }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("renders as a link when href is provided", () => {
    render(<Button href="/contact">Contact us</Button>)
    expect(screen.getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/contact")
  })

  it("applies the primary variant's brand gradient class", () => {
    render(<Button>Primary</Button>)
    expect(screen.getByRole("button")).toHaveClass("bg-brand-gradient")
  })

  it("applies the secondary variant class", () => {
    render(<Button variant="secondary">Secondary</Button>)
    expect(screen.getByRole("button")).toHaveClass("border-brand-purple")
  })

  it("disables the button when disabled is true", () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByRole("button")).toBeDisabled()
  })
})
