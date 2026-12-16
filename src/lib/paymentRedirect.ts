// The payment page refuses to load inside another page's frame (for example an
// embedded preview). There the visitor gets a link to tap that opens it in a
// new tab; everywhere else checkout continues in the same tab.
export const isFramed = (): boolean => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

const DETAILS_KEY = "valorform:checkoutDetails";
export type CheckoutDetails = { fullName: string; email: string; phone: string };

// Kept for this tab only, so coming back from the payment page does not empty
// the form. Cleared once the payment has succeeded.
export const loadCheckoutDetails = (): CheckoutDetails => {
  try {
    const d = JSON.parse(sessionStorage.getItem(DETAILS_KEY) || "{}");
    const str = (v: unknown) => (typeof v === "string" ? v : "");
    return { fullName: str(d.fullName), email: str(d.email), phone: str(d.phone) };
  } catch {
    return { fullName: "", email: "", phone: "" };
  }
};
export const saveCheckoutDetails = (d: CheckoutDetails) => {
  try { sessionStorage.setItem(DETAILS_KEY, JSON.stringify(d)); } catch { /* storage unavailable */ }
};
export const clearCheckoutDetails = () => {
  try { sessionStorage.removeItem(DETAILS_KEY); } catch { /* storage unavailable */ }
};
