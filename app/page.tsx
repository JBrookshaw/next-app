"use client";

import { useEffect, useState } from "react";
import type { WantedResponse, WantedItem } from "@/types/fbi";

const API_BASE = "http://localhost:8080";

function getImageUrl(item: WantedItem): string | null {
  const images = item.images;
  if (!images?.length) return null;
  const first = images[0];
  return first.large ?? first.original ?? first.thumb ?? null;
}

export default function Home() {
  const [data, setData] = useState<WantedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`${API_BASE}/fbi/list?page=${page}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: WantedResponse) => {
        setData(json);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load list");
      })
      .finally(() => setLoading(false));
  }, [page, retry]);

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-600 dark:text-zinc-400">Loading FBI wanted list…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center gap-4 p-4">
        <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 text-center max-w-md">
          Make sure the API is running at {API_BASE}
        </p>
        <button
          type="button"
          onClick={() => setRetry((r) => r + 1)}
          className="rounded-lg bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900 px-4 py-2 text-sm font-medium"
        >
          Retry
        </button>
      </div>
    );
  }

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const currentPage = data?.page ?? 1;
  const totalPages = Math.max(1, Math.ceil(total / items.length)) || 1;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            FBI Most Wanted
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {total} total entries
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {items.length === 0 ? (
          <p className="text-zinc-600 dark:text-zinc-400 py-8 text-center">
            No results on this page.
          </p>
        ) : (
          <ul className="space-y-6">
            {items.map((item, index) => {
              const imgUrl = getImageUrl(item);
              const title =
                item.description ??
                item.details ??
                item.subjects?.[0] ??
                `Wanted #${index + 1}`;
              return (
                <li
                  key={item.uid ?? item.pathId ?? index}
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex gap-4 p-4 sm:p-5">
                    {imgUrl ? (
                      <div className="flex-shrink-0 w-24 h-24 sm:w-32 sm:h-32 rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                        <img
                          src={imgUrl}
                          alt={item.images?.[0]?.caption ?? "Wanted person"}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex-shrink-0 w-24 h-24 sm:w-32 sm:h-32 rounded-lg bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-400 text-xs text-center p-2">
                        No image
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h2 className="font-medium text-zinc-900 dark:text-zinc-100 line-clamp-2">
                        {title}
                      </h2>
                      {item.reward_text && (
                        <p className="mt-1 text-sm font-medium text-amber-700 dark:text-amber-400">
                          {item.reward_text}
                        </p>
                      )}
                      {item.locations?.length ? (
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                          Locations: {item.locations.slice(0, 3).join(", ")}
                          {item.locations.length > 3 && " …"}
                        </p>
                      ) : null}
                      {item.caution && (
                        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-500 line-clamp-2">
                          {item.caution}
                        </p>
                      )}
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-block text-sm text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          View details →
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-50 dark:hover:bg-zinc-700"
            >
              Previous
            </button>
            <span className="text-sm text-zinc-600 dark:text-zinc-400 px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-50 dark:hover:bg-zinc-700"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
