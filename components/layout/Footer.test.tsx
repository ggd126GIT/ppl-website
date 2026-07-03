import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Footer } from "./Footer"

describe("Footer", () => {
  it("renders the company name and current year copyright", () => {
    render(<Footer />)
    // NOTE: getAllByText used instead of getByText because the brief's exact
    // Footer.tsx renders ".ppl Solutions, Inc." both in the standalone
    // tagline <p> and inside the copyright <p>; the unanchored regex from the
    // brief matches both elements, so getByText throws "multiple elements
    // found". See task-2-report.md for details.
    expect(screen.getAllByText(/.ppl Solutions, Inc\./).length).toBeGreaterThan(0)
    expect(screen.getByText(new RegExp(String(new Date().getFullYear())))).toBeInTheDocument()
  })

  it("renders a link to the referral program", () => {
    render(<Footer />)
    expect(screen.getByRole("link", { name: /referral/i })).toHaveAttribute(
      "href",
      "/resources/referral"
    )
  })
})
