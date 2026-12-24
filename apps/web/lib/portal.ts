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

export type PortalMilestone = {
  id: string
  title: string
  notes: string | null
  due_date: string | null
  scope_deliverable_id: string | null
  deliverable_title: string | null
  status: string
  decision_reason: string | null
  decided_by_email: string | null
  decided_at?: string | null
  created_at: string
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
  milestones?: PortalMilestone[]
  finance?: {
    currency: string
    agreed_price: number | null
    invoiced: number
    paid: number
    outstanding: number
    overdue: number
  } | null
}

export const parsePortalPayload = (data: unknown): PortalProjectPayload | null => {
  if (!data || typeof data !== "object") return null
  const payload = data as PortalProjectPayload
  if (payload.error) return payload
  if (!payload.project || !payload.access) return null
  return {
    ...payload,
    change_requests: payload.change_requests || [],
    milestones: payload.milestones || [],
    scope: payload.scope
      ? {
          summary: payload.scope.summary || "",
          deliverables: payload.scope.deliverables || [],
        }
      : null,
  }
}
