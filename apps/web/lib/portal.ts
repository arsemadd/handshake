export type PortalDeliverable = {
  id?: string
  title: string
  notes: string | null
  sort_order: number
}

export type PortalChangeRequest = {
  id: string
  summary: string
  status: string
  proposed_price: number | null
  decision_reason: string | null
  created_at: string
  decided_at?: string | null
  lines: PortalDeliverable[]
}

export type PortalProjectPayload = {
  error: string | null
  access: {
    organization_id: string
    client_id: string
    project_id: string
    token_id?: string
  }
  client: {
    id: string
    name: string
  }
  project: {
    id: string
    name: string
    status: string
    currency: string
    commercial_value: number | null
    start_date: string | null
    end_date: string | null
  }
  scope: {
    summary: string
    deliverables: PortalDeliverable[]
  } | null
  change_requests: PortalChangeRequest[]
}

export const parsePortalPayload = (data: unknown): PortalProjectPayload | null => {
  if (!data || typeof data !== "object") return null
  const payload = data as PortalProjectPayload
  if (payload.error) return payload
  if (!payload.project || !payload.access) return null
  return {
    ...payload,
    change_requests: payload.change_requests || [],
    scope: payload.scope
      ? {
          summary: payload.scope.summary || "",
          deliverables: payload.scope.deliverables || [],
        }
      : null,
  }
}
