import { describe, it, expect } from "vitest"
import { classNames, escapeHtml } from "./format"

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

describe("escapeHtml", () => {
  it("escapes ampersands", () => {
    expect(escapeHtml("foo & bar")).toBe("foo &amp; bar")
  })

  it("escapes less-than signs", () => {
    expect(escapeHtml("foo < bar")).toBe("foo &lt; bar")
  })

  it("escapes greater-than signs", () => {
    expect(escapeHtml("foo > bar")).toBe("foo &gt; bar")
  })

  it("escapes double quotes", () => {
    expect(escapeHtml('foo "bar" baz')).toBe('foo &quot;bar&quot; baz')
  })

  it("escapes single quotes", () => {
    expect(escapeHtml("foo 'bar' baz")).toBe("foo &#39;bar&#39; baz")
  })

  it("escapes multiple special characters together", () => {
    expect(escapeHtml('< > & " \'')).toBe("&lt; &gt; &amp; &quot; &#39;")
  })

  it("passes through strings with no special characters", () => {
    expect(escapeHtml("Hello world")).toBe("Hello world")
  })

  it("escapes HTML tags", () => {
    expect(escapeHtml("<b>hello</b>")).toBe("&lt;b&gt;hello&lt;/b&gt;")
  })
})
