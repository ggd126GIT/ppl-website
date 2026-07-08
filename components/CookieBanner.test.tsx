import { describe, it, expect, beforeEach } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { CookieBanner } from "./CookieBanner"

const STORAGE_KEY = "ppl-cookie-consent-accepted"

describe("CookieBanner", () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it("shows the consent message and Accept button when no prior consent is stored", () => {
    render(<CookieBanner />)
    expect(screen.getByText(/cookies/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /accept/i })).toBeInTheDocument()
  })

  it("hides the banner and stores consent when Accept is clicked", () => {
    render(<CookieBanner />)
    fireEvent.click(screen.getByRole("button", { name: /accept/i }))
    expect(screen.queryByRole("button", { name: /accept/i })).not.toBeInTheDocument()
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("true")
  })

  it("does not render if consent was already accepted previously", () => {
    window.localStorage.setItem(STORAGE_KEY, "true")
    render(<CookieBanner />)
    expect(screen.queryByRole("button", { name: /accept/i })).not.toBeInTheDocument()
  })
})
