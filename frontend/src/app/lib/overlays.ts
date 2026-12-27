import { useSyncExternalStore } from 'react';
import type { Account, Budget, Category, FlowType, Goal, Transaction } from './types';

/**
 * Every dialog opens through this store, from any screen, and is drawn once by
 * the shell. Opening one therefore never renders the page behind it again.
 */
export type Form =
  | { kind: 'transaction'; item?: Transaction }
  | { kind: 'account'; item?: Account }
  | { kind: 'budget'; item?: Budget }
  | { kind: 'goal'; item?: Goal }
  | { kind: 'contribution'; item: Pick<Goal, 'id' | 'name' | 'remaining' | 'monthlyNeeded'> }
  | { kind: 'category'; item?: Category; type?: FlowType };

export interface Confirmation {
  title: string;
  description: string;
  confirmLabel: string;
  /** The dialog stays open until this settles, and stays open if it fails. */
  run: () => Promise<unknown>;
}

interface Overlays {
  form: Form | null;
  confirmation: Confirmation | null;
  search: boolean;
}

let state: Overlays = { form: null, confirmation: null, search: false };
const listeners = new Set<() => void>();
const set = (next: Partial<Overlays>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const openForm = (form: Form) => set({ form, search: false });
export const closeForm = () => set({ form: null });
export const confirm = (confirmation: Confirmation) => set({ confirmation });
export const closeConfirmation = () => set({ confirmation: null });
export const setSearch = (search: boolean) => set({ search });
export const closeAll = () => set({ form: null, confirmation: null, search: false });

export const useOverlays = () => useSyncExternalStore(subscribe, () => state);
