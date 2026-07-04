import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import FaqPage from "./page"
import { faq } from "@/data/faq"

describe("FAQ page", () => {
  it("renders every FAQ question", () => {
    render(<FaqPage />)
    for (const item of faq) {
      expect(screen.getByText(item.question)).toBeInTheDocument()
    }
  })
})
