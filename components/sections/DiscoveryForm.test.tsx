import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { DiscoveryForm } from "./DiscoveryForm"

describe("DiscoveryForm", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) }))
  })

  it("shows a validation error when submitted with required fields empty", async () => {
    render(<DiscoveryForm />)
    fireEvent.click(screen.getByRole("button", { name: /request a consultation/i }))
    expect(await screen.findByText(/full name is required/i)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })

  it("shows a validation error for an invalid email", async () => {
    render(<DiscoveryForm />)
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Jane Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "not-an-email" } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: "Interested in outsourcing." } })
    fireEvent.click(screen.getByRole("button", { name: /request a consultation/i }))
    expect(await screen.findByText(/valid email/i)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })

  it("submits to /api/discovery and shows a success message when valid", async () => {
    render(<DiscoveryForm />)
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Jane Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: "Interested in outsourcing." } })
    fireEvent.click(screen.getByRole("button", { name: /request a consultation/i }))

    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/discovery", expect.objectContaining({ method: "POST" })))
    expect(await screen.findByText(/thanks/i)).toBeInTheDocument()
  })

  it("shows an error message when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ success: false }) }))
    render(<DiscoveryForm />)
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Jane Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: "Interested in outsourcing." } })
    fireEvent.click(screen.getByRole("button", { name: /request a consultation/i }))

    expect(await screen.findByText(/something went wrong/i)).toBeInTheDocument()
    expect(screen.queryByText(/thanks/i)).not.toBeInTheDocument()
  })

  it("silently treats the submission as spam when the honeypot field is filled", async () => {
    render(<DiscoveryForm />)
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Jane Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: "Interested in outsourcing." } })
    fireEvent.change(screen.getByLabelText(/leave this field blank/i), { target: { value: "http://spam.example" } })
    fireEvent.click(screen.getByRole("button", { name: /request a consultation/i }))

    expect(await screen.findByText(/thanks/i)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })
})
