"use client"

import { useState, type FormEvent } from "react"
import { createProjectRecord } from "@/app/actions/crm"

type ClientOption = {
  id: string
  name: string
}

type ProjectFormProps = {
  organizationId: string
  clients: ClientOption[]
}

export const ProjectForm = ({ organizationId, clients }: ProjectFormProps) => {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setPending(true)
    const form = event.currentTarget
    const formData = new FormData(form)
    const result = await createProjectRecord(formData)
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
          aria-label="Project name"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Status</span>
        <select
          name="status"
          defaultValue="draft"
          className="rounded border border-zinc-300 px-3 py-2"
          aria-label="Project status"
        >
          <option value="draft">draft</option>
          <option value="active">active</option>
          <option value="done">done</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Client (optional)</span>
        <select
          name="client_id"
          defaultValue=""
          className="rounded border border-zinc-300 px-3 py-2"
          aria-label="Client"
        >
          <option value="">No client yet</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Currency</span>
        <input
          name="currency"
          defaultValue="ETB"
          className="rounded border border-zinc-300 px-3 py-2"
          aria-label="Currency"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Commercial value</span>
        <input
          name="commercial_value"
          type="number"
          step="0.01"
          min="0"
          className="rounded border border-zinc-300 px-3 py-2"
          aria-label="Commercial value"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Start date</span>
        <input
          name="start_date"
          type="date"
          className="rounded border border-zinc-300 px-3 py-2"
          aria-label="Start date"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>End date</span>
        <input
          name="end_date"
          type="date"
          className="rounded border border-zinc-300 px-3 py-2"
          aria-label="End date"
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
        {pending ? "Saving…" : "Add project"}
      </button>
    </form>
  )
}
