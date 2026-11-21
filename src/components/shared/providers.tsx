"use client";

import { Suspense, useState } from "react";
import { Provider } from "react-redux";
import { makeStore } from "@/store";

function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(makeStore);
  return <Provider store={store}>{children}</Provider>;
}

/**
 * Redux calls Math.random() while creating a store, which Cache Components
 * does not allow in a prerendered shell. The Suspense boundary renders the
 * store (and the app inside it) at request time instead. Every screen is
 * per-user data behind sign-in, so nothing useful is lost from the shell.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <StoreProvider>{children}</StoreProvider>
    </Suspense>
  );
}
