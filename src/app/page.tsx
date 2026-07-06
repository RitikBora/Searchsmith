"use client";

import { useState } from "react";
import { QueryEditor } from "@/components/QueryEditor";

export default function Home() {
  const [query, setQuery] = useState("");
  const [pickedConcepts, setPickedConcepts] = useState<string[]>([]);

  return (
    <main className="flex min-h-screen flex-col items-center gap-4 p-8">
      <h1 className="text-xl font-semibold">Boolean Builder</h1>
      <QueryEditor
        value={query}
        onChange={setQuery}
        onPick={(id) => setPickedConcepts((prev) => [...prev, id])}
      />
      <p className="w-full max-w-2xl text-xs text-zinc-500">
        Picked: {pickedConcepts.length > 0 ? pickedConcepts.join(", ") : "none yet"}
      </p>
    </main>
  );
}
