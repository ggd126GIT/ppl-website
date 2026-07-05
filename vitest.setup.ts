import "@testing-library/jest-dom/vitest"
import { vi } from "vitest"
import { createElement } from "react"

// Mock Next.js Image component for testing
vi.mock("next/image", () => ({
  default: ({ fill, priority, ...props }: any) => {
    // eslint-disable-next-line jsx-a11y/alt-text
    return createElement("img", props)
  },
}))
