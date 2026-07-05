"use client"

import { useState, FormEvent } from "react"
import { Button } from "@/components/ui/Button"
import { isValidEmail } from "@/lib/validation"

interface FormState {
  firstName: string
  lastName: string
  companyName: string
  designation: string
  email: string
  phone: string
  message: string
}

const initialState: FormState = {
  firstName: "",
  lastName: "",
  companyName: "",
  designation: "",
  email: "",
  phone: "",
  message: "",
}

export function ContactForm() {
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
    if (!form.firstName.trim()) {
      setError("First name is required.")
      return
    }
    if (!form.lastName.trim()) {
      setError("Last name is required.")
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
      const response = await fetch("/api/contact", {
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
    return <p className="text-gray-900">Thanks for reaching out &mdash; we&apos;ll get back to you soon.</p>
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="contact-first-name" className="text-sm font-medium text-gray-900">
          First Name
        </label>
        <input
          id="contact-first-name"
          value={form.firstName}
          onChange={(e) => update("firstName", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="contact-last-name" className="text-sm font-medium text-gray-900">
          Last Name
        </label>
        <input
          id="contact-last-name"
          value={form.lastName}
          onChange={(e) => update("lastName", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="contact-company" className="text-sm font-medium text-gray-900">
          Company Name
        </label>
        <input
          id="contact-company"
          value={form.companyName}
          onChange={(e) => update("companyName", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="contact-designation" className="text-sm font-medium text-gray-900">
          Designation
        </label>
        <input
          id="contact-designation"
          value={form.designation}
          onChange={(e) => update("designation", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="contact-email" className="text-sm font-medium text-gray-900">
          Email
        </label>
        <input
          id="contact-email"
          type="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="contact-phone" className="text-sm font-medium text-gray-900">
          Phone
        </label>
        <input
          id="contact-phone"
          value={form.phone}
          onChange={(e) => update("phone", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="contact-message" className="text-sm font-medium text-gray-900">
          Message
        </label>
        <textarea
          id="contact-message"
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          rows={4}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}
      <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="contact-hp">Leave this field blank</label>
        <input
          id="contact-hp"
          name="hp"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={status === "submitting"}>
          Send Message
        </Button>
      </div>
    </form>
  )
}
