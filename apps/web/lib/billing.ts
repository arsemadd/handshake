export type TimeEntry = {
  id: string
  project_id: string
  worked_on: string
  hours: number
  description: string | null
  rate: number
  amount: number
  entry_kind: "day" | "total"
  invoice_id: string | null
  created_at: string
}

export type BillingProfile = {
  legal_name: string | null
  tax_id: string | null
  address_line: string | null
  city_country: string | null
  email: string | null
  payment_heading: string | null
  account_holder: string | null
  bic: string | null
  iban: string | null
  bank_address: string | null
  next_invoice_number: number
}

export type InvoiceParty = {
  name: string
  lines: string[]
}

export type InvoiceDocument = {
  invoiceNumber: string
  issuedOn: string
  from: InvoiceParty
  billTo: InvoiceParty
  lines: { no: number; description: string; hours: number; amount: number }[]
  currency: string
  total: number
  paymentHeading: string
  paymentLines: string[]
  periodLabel: string
}

export const roundMoney = (value: number) => Math.round(value * 100) / 100

export const entryAmount = (hours: number, rate: number) => roundMoney(hours * rate)

export const currencyMark = (currency: string) => {
  if (currency === "EUR") return "€"
  if (currency === "USD") return "$"
  if (currency === "GBP") return "£"
  return `${currency} `
}

export const formatMoneyMark = (currency: string, value: number) =>
  `${currencyMark(currency)}${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

export const monthBounds = (month: string) => {
  const [year, mon] = month.split("-").map(Number)
  const start = `${month}-01`
  const endDate = new Date(Date.UTC(year, mon, 0))
  const end = endDate.toISOString().slice(0, 10)
  return { start, end }
}

export const currentMonth = () => new Date().toISOString().slice(0, 7)

export const formatIssued = (iso: string) => {
  const date = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export const hoursLabel = (hours: number) =>
  Number.isInteger(hours) ? String(hours) : hours.toFixed(2).replace(/0$/, "")

const splitLines = (value: string | null | undefined) =>
  (value || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

export const buildInvoiceDocument = (input: {
  invoiceNumber: string
  issuedOn: string
  currency: string
  periodLabel: string
  profile: BillingProfile | null
  client: {
    name: string
    legal_name?: string | null
    company_id?: string | null
    vat_id?: string | null
    billing_address?: string | null
  }
  serviceTitle: string
  hours: number
  amount: number
}): InvoiceDocument => {
  const profile = input.profile
  const fromLines = [
    profile?.legal_name,
    profile?.tax_id ? `PIN:${profile.tax_id}` : null,
    profile?.address_line,
    profile?.city_country,
    profile?.email,
  ].filter((line): line is string => Boolean(line && line.trim()))

  const billLines = [
    input.client.legal_name || input.client.name,
    input.client.company_id ? `ID:${input.client.company_id}` : null,
    input.client.vat_id ? `VAT ID: ${input.client.vat_id}` : null,
    ...splitLines(input.client.billing_address).map((line, index) =>
      index === 0 && !line.toLowerCase().startsWith("address")
        ? `Address:${line}`
        : line
    ),
  ].filter((line): line is string => Boolean(line && line.trim()))

  const paymentLines = [
    profile?.account_holder ? `Account holder: ${profile.account_holder}` : null,
    profile?.bic ? `BIC: ${profile.bic}` : null,
    profile?.iban ? `IBAN: ${profile.iban}` : null,
    ...splitLines(profile?.bank_address).map((line, index) =>
      index === 0 ? `Wise's address: ${line}` : line
    ),
  ].filter((line): line is string => Boolean(line && line.trim()))

  return {
    invoiceNumber: input.invoiceNumber,
    issuedOn: input.issuedOn,
    from: { name: "From:", lines: fromLines },
    billTo: { name: "Bill to:", lines: billLines },
    lines: [
      {
        no: 1,
        description: input.serviceTitle,
        hours: input.hours,
        amount: input.amount,
      },
    ],
    currency: input.currency,
    total: input.amount,
    paymentHeading: profile?.payment_heading || "Wise Account:",
    paymentLines,
    periodLabel: input.periodLabel,
  }
}
