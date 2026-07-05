import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { ContactForm } from "./ContactForm"

describe("ContactForm", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) }))
  })

  it("shows a validation error when required fields are empty", async () => {
    render(<ContactForm />)
    fireEvent.click(screen.getByRole("button", { name: /send message/i }))
    expect(await screen.findByText(/first name is required/i)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })

  it("submits to /api/contact and shows a success message when valid", async () => {
    render(<ContactForm />)
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Jane" } })
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: "Hello there." } })
    fireEvent.click(screen.getByRole("button", { name: /send message/i }))

    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/contact", expect.objectContaining({ method: "POST" })))
    expect(await screen.findByText(/thanks/i)).toBeInTheDocument()
  })

  it("shows an error message when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ success: false }) }))
    render(<ContactForm />)
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Jane" } })
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: "Hello there." } })
    fireEvent.click(screen.getByRole("button", { name: /send message/i }))

    expect(await screen.findByText(/something went wrong/i)).toBeInTheDocument()
    expect(screen.queryByText(/thanks/i)).not.toBeInTheDocument()
  })

  it("silently treats the submission as spam when the honeypot field is filled", async () => {
    render(<ContactForm />)
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Jane" } })
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: "Hello there." } })
    fireEvent.change(screen.getByLabelText(/leave this field blank/i), { target: { value: "http://spam.example" } })
    fireEvent.click(screen.getByRole("button", { name: /send message/i }))

    expect(await screen.findByText(/thanks/i)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })
})
