// Registry of all transactional email templates.
// Add new templates here so send-transactional-email can resolve them by name.
import { template as purchaseReceiptClient } from './purchase-receipt-client.tsx'
import { template as purchaseReceiptAdmin } from './purchase-receipt-admin.tsx'

export interface TemplateEntry {
  // deno-lint-ignore no-explicit-any
  component: (props: any) => unknown
  subject: string | ((data: Record<string, unknown>) => string)
  displayName?: string
  previewData?: Record<string, unknown>
  to?: string | ((data: Record<string, unknown>) => string)
}

export const TEMPLATES: Record<string, TemplateEntry> = {
  'purchase-receipt-client': purchaseReceiptClient,
  'purchase-receipt-admin': purchaseReceiptAdmin,
}
