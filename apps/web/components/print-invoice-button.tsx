"use client"

export const PrintInvoiceButton = () => {
  return (
    <button
      type="button"
      className="sf-btn sf-btn-primary print:hidden"
      onClick={() => window.print()}
    >
      Print / save PDF
    </button>
  )
}
