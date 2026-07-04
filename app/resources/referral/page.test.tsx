import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import ReferralPage from "./page"

describe("Referral page", () => {
  it("renders the three program steps", () => {
    render(<ReferralPage />)
    expect(screen.getByText("Register")).toBeInTheDocument()
    expect(screen.getByText("Refer")).toBeInTheDocument()
    expect(screen.getByText("Reap Your Rewards")).toBeInTheDocument()
  })

  it("does not render any form controls", () => {
    render(<ReferralPage />)
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })
})
