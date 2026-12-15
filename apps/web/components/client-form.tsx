"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import {
  createClientRecord,
  updateClientRecord,
} from "@/app/actions/crm"

type ClientFormValues = {
  id?: string
  name?: string
  email?: string | null
  phone?: string | null
  notes?: string | null
}

type ClientFormProps = {
  organizationId: string
  mode?: "create" | "edit"
  initialValues?: ClientFormValues
  submitLabel?: string
  onSuccess?: (clientId?: string) => void
  redirectOnCreate?: boolean
}

export const ClientForm = ({
  organizationId,
  mode = "create",
  initialValues,
  submitLabel,
  onSuccess,
  redirectOnCreate = true,
}: ClientFormProps) => {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setPending(true)
    const form = event.currentTarget
    const formData = new FormData(form)

    const result =
      mode === "edit"
        ? await updateClientRecord(formData)
        : await createClientRecord(formData)

    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }

    if (mode === "create") {
      form.reset()
      const clientId =
        "clientId" in result && typeof result.clientId === "string"
          ? result.clientId
          : undefined
      onSuccess?.(clientId)
      if (redirectOnCreate && clientId) {
        router.push(`/app/org/${organizationId}/clients/${clientId}`)
        router.refresh()
        return
      }
    } else {
      onSuccess?.(initialValues?.id)
    }

    setPending(false)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      <input type="hidden" name="organization_id" value={organizationId} />
      {mode === "edit" && initialValues?.id ? (
        <input type="hidden" name="client_id" value={initialValues.id} />
      ) : null}

      <label className="sf-label">
        Name
        <input
          name="name"
          required
          minLength={2}
          defaultValue={initialValues?.name || ""}
          className="sf-input"
          placeholder="Company or person"
          aria-label="Client name"
        />
      </label>
      <label className="sf-label">
        Email
        <input
          name="email"
          type="email"
          defaultValue={initialValues?.email || ""}
          className="sf-input"
          placeholder="name@company.com"
          aria-label="Client email"
        />
      </label>
      <label className="sf-label">
        Phone
        <input
          name="phone"
          defaultValue={initialValues?.phone || ""}
          className="sf-input"
          placeholder="+251…"
          aria-label="Client phone"
        />
      </label>
      <label className="sf-label">
        Notes
        <textarea
          name="notes"
          rows={3}
          defaultValue={initialValues?.notes || ""}
          className="sf-input"
          placeholder="Billing contact, preferences, context"
          aria-label="Client notes"
        />
      </label>

      {error ? (
        <p className="text-[13px] font-semibold text-sf-attention" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className="sf-btn sf-btn-primary">
        {pending
          ? "Saving…"
          : submitLabel || (mode === "edit" ? "Save client" : "Add client")}
      </button>
    </form>
  )
}
