import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Address, User } from '../types/domain';

interface AuthState {
  user: User | null;
  addresses: Address[];
  lastTipPct: number;
  setUser: (user: User | null) => void;
  addAddress: (address: Omit<Address, 'id'>) => Address;
  removeAddress: (id: string) => void;
  setLastTipPct: (pct: number) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      addresses: [],
      lastTipPct: 15,
      setUser: (user) => set({ user }),
      addAddress: (address) => {
        const newAddress: Address = {
          ...address,
          id: `addr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        };
        set((s) => ({ addresses: [...s.addresses, newAddress] }));
        return newAddress;
      },
      removeAddress: (id) => set((s) => ({ addresses: s.addresses.filter((a) => a.id !== id) })),
      setLastTipPct: (pct) => set({ lastTipPct: pct }),
    }),
    { name: 'pietros-auth', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
