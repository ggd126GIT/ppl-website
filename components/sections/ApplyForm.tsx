"use client"

import { useState, FormEvent } from "react"
import { Button } from "@/components/ui/Button"
import { isValidEmail, isValidCvFile, MAX_CV_SIZE_BYTES } from "@/lib/validation"
import type { Job } from "@/data/jobs"

export interface ApplyFormProps {
  jobs: Job[]
}

export function ApplyForm({ jobs }: ApplyFormProps) {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [position, setPosition] = useState(jobs[0]?.id ?? "")
  const [cv, setCv] = useState<File | null>(null)
  const [honeypot, setHoneypot] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle")

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    setError(null)
    if (file && !isValidCvFile(file)) {
      const isTooLarge = file.size > MAX_CV_SIZE_BYTES
      setError(
        isTooLarge
          ? "CV file must be under 2MB."
          : "CV must be a pdf, doc, docx, jpg, or png file."
      )
      setCv(null)
      return
    }
    setCv(file)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    if (honeypot) {
      setStatus("success")
      return
    }
    if (!firstName.trim()) {
      setError("First name is required.")
      return
    }
    if (!lastName.trim()) {
      setError("Last name is required.")
      return
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.")
      return
    }
    if (!cv) {
      setError("A CV file is required.")
      return
    }

    const formData = new FormData()
    formData.set("firstName", firstName)
    formData.set("lastName", lastName)
    formData.set("email", email)
    formData.set("position", position)
    formData.set("cv", cv)

    setStatus("submitting")
    try {
      const response = await fetch("/api/apply", { method: "POST", body: formData })
      if (!response.ok) {
        throw new Error("Request failed")
      }
      setStatus("success")
    } catch {
      setStatus("idle")
      setError("Something went wrong. Please try again.")
    }
  }

  if (status === "success") {
    return <p className="text-gray-900">Thanks for applying — our team will review your application and follow up by email.</p>
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="apply-first-name" className="text-sm font-medium text-gray-900">
          First Name
        </label>
        <input
          id="apply-first-name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="apply-last-name" className="text-sm font-medium text-gray-900">
          Last Name
        </label>
        <input
          id="apply-last-name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="apply-email" className="text-sm font-medium text-gray-900">
          Email
        </label>
        <input
          id="apply-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="apply-position" className="text-sm font-medium text-gray-900">
          Position
        </label>
        <select
          id="apply-position"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        >
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="apply-cv" className="text-sm font-medium text-gray-900">
          CV
        </label>
        <input
          id="apply-cv"
          type="file"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          onChange={handleFileChange}
          className="mt-1 w-full text-sm"
        />
      </div>
      {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}
      <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="apply-hp">Leave this field blank</label>
        <input
          id="apply-hp"
          name="hp"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={status === "submitting"}>
          Submit Application
        </Button>
      </div>
    </form>
  )
}
