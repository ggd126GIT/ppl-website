"use client"

import { useState, FormEvent } from "react"
import { Button } from "@/components/ui/Button"
import { isValidEmail } from "@/lib/validation"

interface FormState {
  fullName: string
  email: string
  companyName: string
  phone: string
  message: string
}

const initialState: FormState = { fullName: "", email: "", companyName: "", phone: "", message: "" }

export function DiscoveryForm() {
  const [form, setForm] = useState<FormState>(initialState)
  const [honeypot, setHoneypot] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle")

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    if (honeypot) {
      setStatus("success")
      return
    }
    if (!form.fullName.trim()) {
      setError("Full name is required.")
      return
    }
    if (!isValidEmail(form.email)) {
      setError("Please enter a valid email address.")
      return
    }
    if (!form.message.trim()) {
      setError("Message is required.")
      return
    }

    setStatus("submitting")
    try {
      const response = await fetch("/api/discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!response.ok) {
        throw new Error("Request failed")
      }
      setStatus("success")
      setForm(initialState)
    } catch {
      setStatus("idle")
      setError("Something went wrong. Please try again.")
    }
  }

  if (status === "success") {
    return <p className="text-gray-900">Thanks — we&apos;ll be in touch shortly to schedule your consultation.</p>
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="discovery-full-name" className="text-sm font-medium text-gray-900">
          Full Name
        </label>
        <input
          id="discovery-full-name"
          value={form.fullName}
          onChange={(e) => update("fullName", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="discovery-email" className="text-sm font-medium text-gray-900">
          Email
        </label>
        <input
          id="discovery-email"
          type="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="discovery-phone" className="text-sm font-medium text-gray-900">
          Phone
        </label>
        <input
          id="discovery-phone"
          value={form.phone}
          onChange={(e) => update("phone", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="discovery-company" className="text-sm font-medium text-gray-900">
          Company Name
        </label>
        <input
          id="discovery-company"
          value={form.companyName}
          onChange={(e) => update("companyName", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="discovery-message" className="text-sm font-medium text-gray-900">
          Message
        </label>
        <textarea
          id="discovery-message"
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          rows={4}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}
      <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="discovery-hp">Leave this field blank</label>
        <input
          id="discovery-hp"
          name="hp"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={status === "submitting"}>
          Request a Consultation
        </Button>
      </div>
    </form>
  )
}
