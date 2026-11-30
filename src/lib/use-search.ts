import { useSyncExternalStore } from "react";

const never = () => () => {};

// The query string, or "" while prerendering.
export const useSearch = () =>
  useSyncExternalStore(never, () => window.location.search, () => "");
