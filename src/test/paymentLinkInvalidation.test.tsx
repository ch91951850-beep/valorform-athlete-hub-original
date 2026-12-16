import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import i18n from "@/i18n/config";
import { CartProvider, type CartItem } from "@/contexts/CartContext";
import { CartDrawer } from "@/components/CartDrawer";
import Checkout from "@/pages/Checkout";
import PaymentFailed from "@/pages/PaymentFailed";

const { invokeMock } = vi.hoisted(() => ({ invokeMock: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { functions: { invoke: invokeMock } },
}));
vi.mock("@/lib/paymentRedirect", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/paymentRedirect")>();
  return { ...actual, isFramed: () => true };
});
vi.mock("@/hooks/useCurrencyFormat", () => ({
  useCurrencyFormat: () => ({ formatPrice: (value: string | number) => String(value), isLoading: false }),
}));
vi.mock("@/components/Navigation", () => ({ Navigation: () => null }));
vi.mock("@/components/Footer", () => ({ Footer: () => null }));
vi.mock("@/components/ScrollToTop", () => ({ ScrollToTop: () => null }));

const session: CartItem = {
  id: "football-Solo-1-Session-1 Session",
  name: "Solo 1 Session",
  price: "65 €",
  duration: "1 Session",
  category: "football",
  mode: "payment",
  quantity: 1,
};

const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => { resolve = r; });
  return { promise, resolve };
};

const renderCheckout = () => render(
  <MemoryRouter>
    <CartProvider><Checkout /></CartProvider>
  </MemoryRouter>,
);

const renderPaymentFailed = () => render(
  <MemoryRouter>
    <CartProvider><CartDrawer /><PaymentFailed /></CartProvider>
  </MemoryRouter>,
);

const fillCheckout = async () => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Full name"), "Test Buyer");
  await user.type(screen.getByLabelText("Email Address"), "buyer@example.com");
  await user.type(screen.getByLabelText("Phone number"), "+49 170 1234567");
  return user;
};

describe("payment links always match the latest cart", () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    invokeMock.mockReset();
    await i18n.changeLanguage("en");
    localStorage.setItem("valorform_cart", JSON.stringify([session]));
  });

  it("discards a checkout response after the quantity changed while loading", async () => {
    const pending = deferred<{ data: { url: string }; error: null }>();
    invokeMock.mockReturnValueOnce(pending.promise);
    renderCheckout();
    const user = await fillCheckout();

    await user.click(screen.getByRole("button", { name: "Proceed to Payment" }));
    expect(screen.getByRole("button", { name: "Processing..." })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Increase quantity of Solo 1 Session" }));
    expect(screen.getByRole("button", { name: "Decrease quantity of Solo 1 Session" })).toBeEnabled();

    await act(async () => pending.resolve({ data: { url: "https://pay.example/old-quantity" }, error: null }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Proceed to Payment" })).toBeEnabled());
    expect(screen.queryByRole("link", { name: "Open payment page" })).not.toBeInTheDocument();
  });

  it("shows the payment link when the cart stayed unchanged", async () => {
    invokeMock.mockResolvedValueOnce({ data: { url: "https://pay.example/current" }, error: null });
    renderCheckout();
    const user = await fillCheckout();

    await user.click(screen.getByRole("button", { name: "Proceed to Payment" }));
    const link = await screen.findByRole("link", { name: "Open payment page" });
    expect(link).toHaveAttribute("href", "https://pay.example/current");
  });

  it("withdraws a retry link when the cart changes", async () => {
    invokeMock.mockResolvedValueOnce({ data: { url: "https://pay.example/retry" }, error: null });
    renderPaymentFailed();
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Retry payment" }));
    expect(await screen.findByRole("link", { name: "Open payment page" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Shopping Cart/ }));
    await user.click(screen.getByRole("button", { name: "Increase quantity of Solo 1 Session" }));
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("link", { name: "Open payment page" })).not.toBeInTheDocument();
  });

  it("discards a retry response after the cart changed while loading", async () => {
    const pending = deferred<{ data: { url: string }; error: null }>();
    invokeMock.mockReturnValueOnce(pending.promise);
    renderPaymentFailed();
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Retry payment" }));
    await user.click(screen.getByRole("button", { name: /Shopping Cart/ }));
    await user.click(screen.getByRole("button", { name: "Increase quantity of Solo 1 Session" }));
    await user.keyboard("{Escape}");
    await act(async () => pending.resolve({ data: { url: "https://pay.example/stale-retry" }, error: null }));

    await waitFor(() => expect(screen.getByRole("button", { name: "Retry payment" })).toBeEnabled());
    expect(screen.queryByRole("link", { name: "Open payment page" })).not.toBeInTheDocument();
  });
});
