"use client"

import { useState, type FormEvent } from "react"
import { createClientRecord } from "@/app/actions/crm"

type ClientFormProps = {
  organizationId: string
}

export const ClientForm = ({ organizationId }: ClientFormProps) => {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setPending(true)
    const form = event.currentTarget
    const formData = new FormData(form)
    const result = await createClientRecord(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }
    form.reset()
    setPending(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input type="hidden" name="organization_id" value={organizationId} />
      <label className="sf-label">
        Name
        <input
          name="name"
          required
          minLength={2}
          className="sf-input"
          aria-label="Client name"
        />
      </label>
      <label className="sf-label">
        Email
        <input
          name="email"
          type="email"
          className="sf-input"
          aria-label="Client email"
        />
      </label>
      <label className="sf-label">
        Phone
        <input name="phone" className="sf-input" aria-label="Client phone" />
      </label>
      <label className="sf-label">
        Notes
        <textarea
          name="notes"
          rows={2}
          className="sf-input"
          aria-label="Client notes"
        />
      </label>
      {error ? (
        <p className="text-sm font-semibold text-sf-danger" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="sf-btn sf-btn-primary">
        {pending ? "Saving…" : "Add client"}
      </button>
    </form>
  )
}
