import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CartLine, CartLinePayload } from '../types/domain';

interface CartState {
  lines: CartLine[];
  addLine: (line: CartLinePayload) => void;
  addLines: (lines: CartLinePayload[]) => void;
  setQty: (id: string, qty: number) => void;
  removeLine: (id: string) => void;
  clear: () => void;
}

function newId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      addLine: (line) => set((s) => ({ lines: [...s.lines, { ...line, id: newId() }] })),
      addLines: (payloads) =>
        set((s) => ({ lines: [...s.lines, ...payloads.map((p) => ({ ...p, id: newId() }))] })),
      setQty: (id, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((l) => l.id !== id) : s.lines.map((l) => (l.id === id ? { ...l, qty } : l)),
        })),
      removeLine: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'pietros-cart', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export function useCartCount(): number {
  return useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
}
