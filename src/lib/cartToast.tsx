import { ToastAction } from "@/components/ui/toast";

// The cart is a panel in the page header; "added to cart" messages open it
// through this event so they need no access to the header's state.
export const OPEN_CART_EVENT = "valorform:open-cart";
export const openCart = () => window.dispatchEvent(new Event(OPEN_CART_EVENT));

/** "View cart" button for messages shown with `useToast`. */
export const viewCartAction = (label: string) => (
  <ToastAction altText={label} onClick={openCart}>{label}</ToastAction>
);

/** "View cart" button for messages shown with sonner. */
export const viewCartSonner = (label: string) => ({ action: { label, onClick: openCart } });
