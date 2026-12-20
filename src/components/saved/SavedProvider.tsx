"use client";
import { createContext, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LocalDataStore, localStorageAdapter, memoryStorage, type DataStore } from "@/lib/dataStore";
import { betaFrom } from "@/lib/saved";

const BETA_KEY = "turnauskalenteri:beta";

export type SavedContextValue = { store: DataStore; beta: boolean };
export const SavedContext = createContext<SavedContextValue | null>(null);

/** localStorage when the browser allows it; otherwise memory (private mode: the list lasts until reload). */
function makeStore(): DataStore {
  try {
    localStorage.setItem("turnauskalenteri:probe", "1");
    localStorage.removeItem("turnauskalenteri:probe");
    return new LocalDataStore({ storage: localStorageAdapter() });
  } catch {
    return new LocalDataStore({ storage: memoryStorage() });
  }
}

/**
 * The JoJo's list for the whole app: data store, React Query cache and the beta toggle. Beta starts off on
 * the server and in the first render, so pages render the same for everyone and nothing flashes.
 */
export function SavedProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } }));
  const [value, setValue] = useState<SavedContextValue | null>(null);
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(BETA_KEY);
    } catch {}
    const b = betaFrom(window.location.search, stored);
    try {
      if (b.store) localStorage.setItem(BETA_KEY, b.store);
    } catch {}
    setValue({ store: makeStore(), beta: b.on }); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);
  return (
    <QueryClientProvider client={client}>
      <SavedContext value={value}>{children}</SavedContext>
    </QueryClientProvider>
  );
}
