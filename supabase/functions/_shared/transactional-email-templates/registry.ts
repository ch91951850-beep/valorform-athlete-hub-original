// Registry of all transactional email templates.
// Add new templates here so send-transactional-email can resolve them by name.
import { template as purchaseReceiptClient } from './purchase-receipt-client.tsx'
import { template as purchaseReceiptAdmin } from './purchase-receipt-admin.tsx'
import { template as subscriptionRenewalClient } from './subscription-renewal-client.tsx'
import { template as subscriptionRenewalAdmin } from './subscription-renewal-admin.tsx'
import { template as expiryReminderClient } from './expiry-reminder-client.tsx'
import { template as expiryReminderAdmin } from './expiry-reminder-admin.tsx'
import { template as emailDeliveryAlert } from './email-delivery-alert.tsx'
import { template as paymentMethodsAlert } from './payment-methods-alert.tsx'
import { template as planSwitchFailureAlert } from './plan-switch-failure-alert.tsx'
import { template as paymentMethodsChanged } from './payment-methods-changed.tsx'

export interface TemplateEntry {
  // deno-lint-ignore no-explicit-any
  component: (props: any) => unknown
  subject: string | ((data: Record<string, unknown>) => string)
  displayName?: string
  previewData?: Record<string, unknown>
  to?: string | ((data: Record<string, unknown>) => string)
  mandatory?: boolean
}

export const TEMPLATES: Record<string, TemplateEntry> = {
  'purchase-receipt-client': purchaseReceiptClient,
  'purchase-receipt-admin': purchaseReceiptAdmin,
  'subscription-renewal-client': subscriptionRenewalClient,
  'subscription-renewal-admin': subscriptionRenewalAdmin,
  'expiry-reminder-client': expiryReminderClient,
  'expiry-reminder-admin': expiryReminderAdmin,
  'email-delivery-alert': emailDeliveryAlert,
  'payment-methods-alert': paymentMethodsAlert,
  'plan-switch-failure-alert': planSwitchFailureAlert,
  'payment-methods-changed': paymentMethodsChanged,
}
