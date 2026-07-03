import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { LeadershipCard } from "./LeadershipCard"
import type { TeamMember } from "@/data/team"

const member: TeamMember = {
  name: "Joey Lianko",
  role: "Chief Operating Officer / Co-founder",
  photo: "/images/team/joey-lianko.jpg",
}

describe("LeadershipCard", () => {
  it("renders the member's name, role, and photo", () => {
    render(<LeadershipCard member={member} />)
    expect(screen.getByText("Joey Lianko")).toBeInTheDocument()
    expect(screen.getByText("Chief Operating Officer / Co-founder")).toBeInTheDocument()
    expect(screen.getByRole("img", { name: "Joey Lianko" })).toHaveAttribute(
      "src",
      "/images/team/joey-lianko.jpg"
    )
  })
})
