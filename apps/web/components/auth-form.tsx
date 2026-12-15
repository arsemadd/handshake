"use client"

import { useState, type FormEvent } from "react"

type AuthAction = (formData: FormData) => Promise<{ error: string } | void>

type AuthFormProps = {
  action: AuthAction
  submitLabel: string
  nextPath?: string
}

export const AuthForm = ({
  action,
  submitLabel,
  nextPath,
}: AuthFormProps) => {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setPending(true)
    const formData = new FormData(event.currentTarget)
    const result = await action(formData)
    if (result?.error) {
      setError(result.error)
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
      <label className="sf-label">
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="sf-input"
          aria-label="Email"
        />
      </label>
      <label className="sf-label">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="current-password"
          className="sf-input"
          aria-label="Password"
        />
      </label>
      {error ? (
        <p className="text-sm font-semibold text-sf-danger" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="sf-btn sf-btn-primary">
        {pending ? "Please wait…" : submitLabel}
      </button>
    </form>
  )
}
