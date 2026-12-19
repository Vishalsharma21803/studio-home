import { today, type Invoice } from "./data.ts"

export type InvoiceStatus = "Draft" | "Sent" | "Overdue" | "Paid"

/** Follows what is marked done. Overdue comes from the date, never stored. */
export function invoiceStatus(
  invoice: Invoice,
  done: string[] = []
): InvoiceStatus {
  const payment =
    invoice.move?.who === "client" ? invoice.id : `${invoice.id}-pay`
  if (invoice.status === "Paid" || done.includes(payment)) return "Paid"
  if (invoice.status === "Draft" && !done.includes(invoice.id)) return "Draft"
  return invoice.due && invoice.due < today ? "Overdue" : "Sent"
}

/** A draft has no date until it is sent. */
export const payBy = (invoice: Invoice, status: InvoiceStatus) =>
  invoice.due ?? (status === "Draft" ? null : (invoice.then?.due ?? null))
