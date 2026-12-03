"use client"

import { useState, type FormEvent } from "react"
import { createWorkspace } from "@/app/actions/auth"

export const WorkspaceForm = () => {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setPending(true)
    const formData = new FormData(event.currentTarget)
    try {
      const result = await createWorkspace(formData)
      if (result?.error) {
        setError(result.error)
        setPending(false)
      }
    } catch {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label className="sf-label">
        Agency name
        <input
          name="name"
          type="text"
          required
          minLength={2}
          placeholder="Bole Digital"
          className="sf-input"
          aria-label="Workspace name"
        />
      </label>
      {error ? (
        <p className="text-sm font-semibold text-sf-danger" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="sf-btn sf-btn-primary">
        {pending ? "Creating…" : "Create workspace"}
      </button>
    </form>
  )
}
