"use client";

import dynamic from "next/dynamic";

const AgentBrain = dynamic(() => import("./AgentBrain"), { ssr: false });

export default function Background() {
  return <AgentBrain />;
}
