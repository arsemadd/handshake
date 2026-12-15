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
  onSuccess?: () => void
}

export const ProjectForm = ({
  organizationId,
  clients,
  onSuccess,
}: ProjectFormProps) => {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setPending(true)
    const form = event.currentTarget
    const formData = new FormData(form)
    try {
      const result = await createProjectRecord(formData)
      if (result?.error) {
        setError(result.error)
        setPending(false)
        return
      }
      onSuccess?.()
    } catch {
      onSuccess?.()
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      <input type="hidden" name="organization_id" value={organizationId} />
      <label className="sf-label">
        Name
        <input
          name="name"
          required
          minLength={2}
          className="sf-input"
          placeholder="Project name"
          aria-label="Project name"
        />
      </label>
      <label className="sf-label">
        Status
        <select
          name="status"
          defaultValue="draft"
          className="sf-input"
          aria-label="Project status"
        >
          <option value="draft">draft</option>
          <option value="active">active</option>
          <option value="done">done</option>
        </select>
      </label>
      <label className="sf-label">
        Client
        <select
          name="client_id"
          defaultValue=""
          className="sf-input"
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
      <div className="grid grid-cols-2 gap-3">
        <label className="sf-label">
          Currency
          <input
            name="currency"
            defaultValue="ETB"
            className="sf-input"
            aria-label="Currency"
          />
        </label>
        <label className="sf-label">
          Value
          <input
            name="commercial_value"
            type="number"
            step="0.01"
            min="0"
            className="sf-input"
            placeholder="0"
            aria-label="Commercial value"
          />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="sf-label">
          Start
          <input
            name="start_date"
            type="date"
            className="sf-input"
            aria-label="Start date"
          />
        </label>
        <label className="sf-label">
          End
          <input
            name="end_date"
            type="date"
            className="sf-input"
            aria-label="End date"
          />
        </label>
      </div>
      {error ? (
        <p className="text-[13px] font-semibold text-sf-attention" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="sf-btn sf-btn-primary">
        {pending ? "Saving…" : "Add project"}
      </button>
    </form>
  )
}
