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
      // redirect() from the server action throws; navigation continues
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-zinc-700">Agency / studio name</span>
        <input
          name="name"
          type="text"
          required
          minLength={2}
          placeholder="e.g. Bole Digital"
          className="rounded border border-zinc-300 px-3 py-2"
          aria-label="Workspace name"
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
        {pending ? "Creating…" : "Create workspace"}
      </button>
      <p className="text-xs text-zinc-500">
        You become the owner. Later you can belong to more than one workspace.
      </p>
    </form>
  )
}
