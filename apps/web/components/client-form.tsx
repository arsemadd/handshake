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
    <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-3">
      <input type="hidden" name="organization_id" value={organizationId} />
      <label className="flex flex-col gap-1 text-sm">
        <span>Name (required)</span>
        <input
          name="name"
          required
          minLength={2}
          className="rounded border border-zinc-300 px-3 py-2"
          aria-label="Client name"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Email</span>
        <input
          name="email"
          type="email"
          className="rounded border border-zinc-300 px-3 py-2"
          aria-label="Client email"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Phone</span>
        <input
          name="phone"
          className="rounded border border-zinc-300 px-3 py-2"
          aria-label="Client phone"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Notes</span>
        <textarea
          name="notes"
          rows={2}
          className="rounded border border-zinc-300 px-3 py-2"
          aria-label="Client notes"
        />
      </label>
      {error ? (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Add client"}
      </button>
    </form>
  )
}
