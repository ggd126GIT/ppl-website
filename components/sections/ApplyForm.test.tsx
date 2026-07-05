import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { ApplyForm } from "./ApplyForm"
import type { Job } from "@/data/jobs"

const jobs: Job[] = [
  {
    id: "network-administrator",
    title: "Network Administrator",
    mode: "Hybrid",
    posted: "2026-07-01",
    description: "desc",
  },
]

function makeFile(name: string, type: string, sizeBytes: number) {
  const file = new File([new Uint8Array(sizeBytes)], name, { type })
  return file
}

describe("ApplyForm", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) }))
  })

  it("renders a position option for every job", () => {
    render(<ApplyForm jobs={jobs} />)
    expect(screen.getByRole("option", { name: "Network Administrator" })).toBeInTheDocument()
  })

  it("rejects a CV file with a disallowed type", async () => {
    render(<ApplyForm jobs={jobs} />)
    const input = screen.getByLabelText(/cv/i) as HTMLInputElement
    fireEvent.change(input, { target: { files: [makeFile("resume.txt", "text/plain", 1024)] } })
    expect(await screen.findByText(/pdf, doc, docx, jpg, or png/i)).toBeInTheDocument()
  })

  it("rejects a CV file over 2MB", async () => {
    render(<ApplyForm jobs={jobs} />)
    const input = screen.getByLabelText(/cv/i) as HTMLInputElement
    fireEvent.change(input, { target: { files: [makeFile("resume.pdf", "application/pdf", 3 * 1024 * 1024)] } })
    expect(await screen.findByText(/2mb/i)).toBeInTheDocument()
  })

  it("submits FormData to /api/apply when valid", async () => {
    render(<ApplyForm jobs={jobs} />)
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Jane" } })
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/position/i), { target: { value: "network-administrator" } })
    fireEvent.change(screen.getByLabelText(/cv/i), {
      target: { files: [makeFile("resume.pdf", "application/pdf", 1024)] },
    })
    fireEvent.click(screen.getByRole("button", { name: /submit application/i }))

    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/apply", expect.objectContaining({ method: "POST" })))
    const call = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[1].body).toBeInstanceOf(FormData)
    expect(await screen.findByText(/thanks/i)).toBeInTheDocument()
  })

  it("shows an error message when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ success: false }) }))
    render(<ApplyForm jobs={jobs} />)
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Jane" } })
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/position/i), { target: { value: "network-administrator" } })
    fireEvent.change(screen.getByLabelText(/cv/i), {
      target: { files: [makeFile("resume.pdf", "application/pdf", 1024)] },
    })
    fireEvent.click(screen.getByRole("button", { name: /submit application/i }))

    expect(await screen.findByText(/something went wrong/i)).toBeInTheDocument()
    expect(screen.queryByText(/thanks/i)).not.toBeInTheDocument()
  })

  it("silently treats the submission as spam when the honeypot field is filled", async () => {
    render(<ApplyForm jobs={jobs} />)
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Jane" } })
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/position/i), { target: { value: "network-administrator" } })
    fireEvent.change(screen.getByLabelText(/cv/i), {
      target: { files: [makeFile("resume.pdf", "application/pdf", 1024)] },
    })
    fireEvent.change(screen.getByLabelText(/leave this field blank/i), { target: { value: "http://spam.example" } })
    fireEvent.click(screen.getByRole("button", { name: /submit application/i }))

    expect(await screen.findByText(/thanks/i)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })
})
