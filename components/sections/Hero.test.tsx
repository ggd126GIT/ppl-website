import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Hero } from "./Hero"

describe("Hero", () => {
  it("renders the title and subtitle", () => {
    render(<Hero title="Power your business with .ppl" subtitle="Your achievement is proof of our dedication." />)
    expect(screen.getByRole("heading", { name: "Power your business with .ppl" })).toBeInTheDocument()
    expect(screen.getByText("Your achievement is proof of our dedication.")).toBeInTheDocument()
  })

  it("renders a CTA button when ctaLabel and ctaHref are provided", () => {
    render(<Hero title="Title" subtitle="Subtitle" ctaLabel="Get Started" ctaHref="/contact" />)
    expect(screen.getByRole("link", { name: "Get Started" })).toHaveAttribute("href", "/contact")
  })

  it("does not render a CTA when ctaLabel is omitted", () => {
    render(<Hero title="Title" subtitle="Subtitle" />)
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
  })

  it("renders the highlighted portion of the title in gold when backgroundImage and highlight are provided", () => {
    render(
      <Hero
        title="Power your business with .ppl"
        subtitle="Subtitle"
        backgroundImage="/images/hero/home.png"
        highlight=".ppl"
      />
    )
    const heading = screen.getByRole("heading", { name: "Power your business with .ppl" })
    expect(heading.querySelector(".text-brand-gold")).toHaveTextContent(".ppl")
  })
})
