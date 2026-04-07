"use client";

import dynamic from "next/dynamic";

// Agora SDK touches browser globals at import time — disable SSR entirely.
const ReachyClient = dynamic(
  () => import("@/components/ReachyClient"),
  { ssr: false }
);

export default function Page() {
  return <ReachyClient />;
}
