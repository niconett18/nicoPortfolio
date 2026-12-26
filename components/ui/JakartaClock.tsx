"use client";

import { useSyncExternalStore } from "react";

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
});

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 5000);
  return () => clearInterval(id);
}

/** Current time in Jakarta. Blank on the server so hydration always agrees. */
export default function JakartaClock({ className = "" }: { className?: string }) {
  const time = useSyncExternalStore(
    subscribe,
    () => formatter.format(new Date()),
    () => "--:--",
  );
  return <span className={`clock ${className}`.trim()}>{time} WIB</span>;
}
