import { describe, it, expect } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { FaqAccordion } from "./FaqAccordion"
import type { FaqItem } from "@/data/faq"

const items: FaqItem[] = [
  { question: "Why the Philippines?", answer: "Filipinos are known for being service-oriented." },
  { question: "How do I get started?", answer: "Start with a consultation with our sales team." },
]

describe("FaqAccordion", () => {
  it("renders every question and hides answers by default", () => {
    render(<FaqAccordion items={items} />)
    expect(screen.getByText("Why the Philippines?")).toBeInTheDocument()
    expect(screen.getByText("How do I get started?")).toBeInTheDocument()
    expect(screen.queryByText("Filipinos are known for being service-oriented.")).not.toBeInTheDocument()
  })

  it("shows an answer when its question is clicked", () => {
    render(<FaqAccordion items={items} />)
    fireEvent.click(screen.getByText("Why the Philippines?"))
    expect(screen.getByText("Filipinos are known for being service-oriented.")).toBeInTheDocument()
  })

  it("closes the previously open answer when a different question is clicked", () => {
    render(<FaqAccordion items={items} />)
    fireEvent.click(screen.getByText("Why the Philippines?"))
    fireEvent.click(screen.getByText("How do I get started?"))
    expect(screen.queryByText("Filipinos are known for being service-oriented.")).not.toBeInTheDocument()
    expect(screen.getByText("Start with a consultation with our sales team.")).toBeInTheDocument()
  })

  it("closes an open answer when its question is clicked again", () => {
    render(<FaqAccordion items={items} />)
    fireEvent.click(screen.getByText("Why the Philippines?"))
    fireEvent.click(screen.getByText("Why the Philippines?"))
    expect(screen.queryByText("Filipinos are known for being service-oriented.")).not.toBeInTheDocument()
  })
})
