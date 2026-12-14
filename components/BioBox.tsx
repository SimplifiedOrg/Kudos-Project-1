"use client";

import { useState, useTransition } from "react";
import { saveBio } from "@/app/actions";

// No length limit of its own: the bio column's is the one that holds.
export default function BioBox({ bio }: { bio: string }) {
  const [text, setText] = useState(bio);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <div className="max-w-lg">
      <textarea
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setError(null);
          setSaved(false);
        }}
        rows={3}
        placeholder="Say something about yourself"
        className="w-full resize-none rounded-2xl border border-stone-300 px-4 py-2.5 outline-none focus:border-indigo-500"
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          onClick={() =>
            startTransition(async () => {
              const result = await saveBio(text);
              setError(result.error ?? null);
              setSaved(!result.error);
            })
          }
          disabled={pending}
          className="rounded-full border border-stone-300 px-5 py-2 font-semibold hover:bg-stone-100 disabled:opacity-40"
        >
          Save
        </button>
        {saved && <span className="text-sm text-stone-500">Saved</span>}
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
