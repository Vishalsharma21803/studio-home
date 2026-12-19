import { today, type Invoice } from "./data.ts"

/** Overdue is worked out from the date, never stored. */
export const invoiceStatus = (invoice: Invoice) =>
  invoice.status === "Sent" && invoice.due && invoice.due < today
    ? "Overdue"
    : invoice.status
