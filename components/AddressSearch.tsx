"use client";

import { apiBase } from "@/lib/api";
import { useEffect, useId, useRef, useState } from "react";

export default function AddressSearch({
  value,
  onChange,
  placeholder = "Start typing an address",
  className = "w-full bg-zinc-950 border border-zinc-800 p-2",
}: {
  value: string;
  onChange: (address: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const listId = useId();
  const session = useRef(Math.random().toString(36).slice(2));
  const [query, setQuery] = useState(value);
  const [predictions, setPredictions] = useState<{ place_id: string; description: string; main_text?: string; secondary_text?: string }[]>([]);

  useEffect(() => { setQuery(value); }, [value]);

  useEffect(() => {
    const handle = window.setTimeout(async () => {
      if (query.trim().length < 3) {
        setPredictions([]);
        return;
      }
      try {
        const response = await fetch(`${apiBase()}/api/places/autocomplete?q=${encodeURIComponent(query.trim())}&session=${session.current}`);
        const data = await response.json();
        setPredictions(Array.isArray(data.predictions) ? data.predictions : []);
      } catch {
        setPredictions([]);
      }
    }, 250);
    return () => window.clearTimeout(handle);
  }, [query]);

  async function choose(prediction: { place_id: string; description: string }) {
    setQuery(prediction.description);
    setPredictions([]);
    try {
      const response = await fetch(`${apiBase()}/api/places/details?place_id=${encodeURIComponent(prediction.place_id)}&session=${session.current}`);
      const data = await response.json();
      onChange(data.address || prediction.description);
    } catch {
      onChange(prediction.description);
    }
  }

  return (
    <div className="relative">
      <input
        value={query}
        autoComplete="off"
        aria-controls={listId}
        placeholder={placeholder}
        className={className}
        onChange={(event) => {
          setQuery(event.target.value);
          onChange(event.target.value);
        }}
      />
      {predictions.length > 0 && (
        <ul id={listId} className="absolute z-20 mt-1 max-h-56 w-full overflow-auto border border-zinc-700 bg-zinc-950 text-sm">
          {predictions.map((prediction) => (
            <li key={prediction.place_id}>
              <button type="button" className="w-full px-3 py-2 text-left hover:bg-zinc-800" onClick={() => choose(prediction)}>
                <span className="block font-bold">{prediction.main_text || prediction.description}</span>
                {prediction.secondary_text && <span className="block text-xs text-zinc-500">{prediction.secondary_text}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
