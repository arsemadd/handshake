"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { updateProjectCommercial } from "@/app/actions/scope"

type ClientOption = {
  id: string
  name: string
}

type ProjectCommercialFormProps = {
  organizationId: string
  projectId: string
  clients: ClientOption[]
  clientId: string | null
  status: string
  currency: string
  commercialValue: number | null
  startDate: string | null
  endDate: string | null
  canEdit: boolean
}

export const ProjectCommercialForm = ({
  organizationId,
  projectId,
  clients,
  clientId,
  status,
  currency,
  commercialValue,
  startDate,
  endDate,
  canEdit,
}: ProjectCommercialFormProps) => {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canEdit) return
    setError(null)
    setSaved(false)
    setPending(true)
    const formData = new FormData(event.currentTarget)
    const result = await updateProjectCommercial(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }
    setSaved(true)
    setPending(false)
    router.refresh()
  }

  if (!canEdit) {
    return null
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input type="hidden" name="organization_id" value={organizationId} />
      <input type="hidden" name="project_id" value={projectId} />
      <label className="sf-label">
        Client
        <select
          name="client_id"
          defaultValue={clientId || ""}
          className="sf-input"
          aria-label="Project client"
        >
          <option value="">No client yet</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))}
        </select>
      </label>
      <label className="sf-label">
        Status
        <select
          name="status"
          defaultValue={status}
          className="sf-input"
          aria-label="Project status"
        >
          <option value="draft">draft</option>
          <option value="active">active</option>
          <option value="done">done</option>
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="sf-label">
          Currency
          <input
            name="currency"
            defaultValue={currency}
            className="sf-input"
            aria-label="Currency"
          />
        </label>
        <div className="sf-label">
          Agreed price
          <div
            className="rounded-[12px] border border-sf-border bg-sf-surface-muted px-3 py-2.5 text-[14px] font-semibold text-sf-text"
            aria-label="Agreed price locked"
          >
            {commercialValue != null ? `${currency} ${commercialValue}` : "—"}
          </div>
          <p className="text-[11.5px] font-normal text-sf-text-soft">
            Locked. Updates only when a change request is approved.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="sf-label">
          Start
          <input
            name="start_date"
            type="date"
            defaultValue={startDate || ""}
            className="sf-input"
            aria-label="Start date"
          />
        </label>
        <label className="sf-label">
          End
          <input
            name="end_date"
            type="date"
            defaultValue={endDate || ""}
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
      {saved ? (
        <p className="text-[13px] font-medium text-sf-success" role="status">
          Project details saved.
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="sf-btn sf-btn-secondary self-start">
        {pending ? "Saving…" : "Save project details"}
      </button>
    </form>
  )
}
