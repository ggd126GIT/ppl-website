import { describe, it, expect } from "vitest"
import { classNames } from "./format"

describe("classNames", () => {
  it("joins truthy class names with a space", () => {
    expect(classNames("a", "b", "c")).toBe("a b c")
  })

  it("filters out false, null, and undefined", () => {
    expect(classNames("a", false, undefined, null, "b")).toBe("a b")
  })

  it("returns an empty string when nothing is truthy", () => {
    expect(classNames(false, undefined, null)).toBe("")
  })
})
