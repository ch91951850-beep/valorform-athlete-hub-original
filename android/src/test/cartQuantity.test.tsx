import { describe, it, expect, beforeEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { CartProvider, useCart, CartItem } from "@/contexts/CartContext";

const wrapper = ({ children }: { children: ReactNode }) => <CartProvider>{children}</CartProvider>;
const session: CartItem = { id: "football-Solo-1-Session-1 Session", name: "Solo 1 Session", price: "65 €", duration: "1 Session", category: "football", mode: "payment", quantity: 1 };
const plan: CartItem = { id: "fitness-plan", name: "1-Pack", price: "100 €", duration: "3 Months", category: "fitness", mode: "subscription", quantity: 1 };

describe("editing the quantity in the cart", () => {
  beforeEach(() => localStorage.clear());

  it("changes the quantity of a single session", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => result.current.addItem(session));
    act(() => result.current.updateQuantity(session.id, 3));
    expect(result.current.items[0].quantity).toBe(3);
    expect(result.current.itemCount).toBe(3);
  });

  it("never goes below 1 or above the 10 that checkout accepts", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => result.current.addItem(session));
    act(() => result.current.updateQuantity(session.id, 0));
    expect(result.current.items[0].quantity).toBe(1);
    act(() => result.current.updateQuantity(session.id, 11));
    expect(result.current.items[0].quantity).toBe(10);
  });

  it("keeps a monthly plan at one", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => result.current.addItem(plan));
    act(() => result.current.updateQuantity(plan.id, 2));
    expect(result.current.items[0].quantity).toBe(1);
  });
});
