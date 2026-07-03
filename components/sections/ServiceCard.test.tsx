import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { ServiceCard } from "./ServiceCard"
import type { Service } from "@/data/services"

const service: Service = {
  id: "customer-support",
  title: "Customer Support",
  description: "Round-the-clock, multi-channel customer care.",
  icon: "/images/icons/customer-support.svg",
}

describe("ServiceCard", () => {
  it("renders the service title and description", () => {
    render(<ServiceCard service={service} />)
    expect(screen.getByRole("heading", { name: "Customer Support" })).toBeInTheDocument()
    expect(screen.getByText("Round-the-clock, multi-channel customer care.")).toBeInTheDocument()
  })

  it("renders the icon with alt text matching the title", () => {
    render(<ServiceCard service={service} />)
    expect(screen.getByRole("img", { name: "Customer Support" })).toHaveAttribute(
      "src",
      "/images/icons/customer-support.svg"
    )
  })
})
