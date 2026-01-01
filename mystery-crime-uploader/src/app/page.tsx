'use client';

import { useEffect, useMemo, useState } from "react";

interface HistoryEntry {
  requestId: string;
  status: "success" | "failure";
  videoId?: string;
  videoUrl?: string;
  errors?: string[];
  publishedAt?: string;
  loggedAt: string;
}

interface UploadResponse {
  outcome: HistoryEntry;
}

export default function Home() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const latestSuccess = useMemo(
    () => history.find((entry) => entry.status === "success"),
    [history],
  );

  const fetchHistory = async () => {
    const response = await fetch("/api/upload");
    if (!response.ok) return;
    const data = (await response.json()) as { history: HistoryEntry[] };
    setHistory(data.history);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });
      const payload = (await response.json()) as UploadResponse & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Upload failed");
      }

      setMessage("Upload workflow triggered successfully.");
      setHistory((prev) => [payload.outcome, ...prev]);
      event.currentTarget.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-black to-zinc-900 text-zinc-100">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-16">
        <header className="space-y-2">
          <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">
            Mystery & Crime Automation Suite
          </p>
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            Cinematic YouTube Upload Orchestrator
          </h1>
          <p className="max-w-3xl text-lg text-zinc-400">
            Validate, enhance, and publish your long-form Mystery & Crime episodes with automated
            metadata, cinematic scheduling, and YouTube compliance checks.
          </p>
        </header>

        <section className="grid gap-10 lg:grid-cols-[1.1fr,0.9fr]">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-8 shadow-2xl shadow-black/30"
          >
            <h2 className="text-2xl font-semibold">Upload Workflow</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Provide your final master video and cinematic thumbnail to trigger the full automation.
            </p>

            <div className="mt-8 space-y-6">
              <div>
                <label className="block text-sm font-medium text-zinc-300">Video (MP4)</label>
                <input
                  name="video"
                  type="file"
                  accept="video/mp4,video/*"
                  required
                  className="mt-2 block w-full rounded-lg border border-zinc-800 bg-black/60 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <p className="mt-1 text-xs text-zinc-500">5-10 min, 16:9, 1080p minimum.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300">Thumbnail</label>
                <input
                  name="thumbnail"
                  type="file"
                  accept="image/png,image/jpeg"
                  required
                  className="mt-2 block w-full rounded-lg border border-zinc-800 bg-black/60 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <p className="mt-1 text-xs text-zinc-500">1280x720, &lt; 2MB, high contrast.</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-zinc-300">Language</label>
                  <select
                    name="language"
                    defaultValue="en"
                    className="mt-2 w-full rounded-lg border border-zinc-800 bg-black/60 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="hinglish">Hinglish</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300">Playlist ID</label>
                  <input
                    name="playlistId"
                    placeholder="Optional"
                    className="mt-2 w-full rounded-lg border border-zinc-800 bg-black/60 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300">
                  Story Keywords (comma separated)
                </label>
                <textarea
                  name="keywords"
                  rows={3}
                  placeholder="e.g. missing heiress, monsoon mansion, whispering alibi"
                  className="mt-2 w-full rounded-lg border border-zinc-800 bg-black/60 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <fieldset className="space-y-3 rounded-xl border border-zinc-800/60 bg-black/40 p-4">
                <legend className="px-2 text-xs uppercase tracking-wider text-zinc-500">
                  Scheduling
                </legend>

                <label className="flex items-center gap-3 text-sm text-zinc-300">
                  <input
                    type="radio"
                    name="visibility"
                    value="public"
                    defaultChecked
                    className="h-4 w-4 border-zinc-700 bg-black focus:ring-indigo-500"
                  />
                  Publish immediately after upload
                </label>

                <label className="flex items-start gap-3 text-sm text-zinc-300">
                  <input
                    type="radio"
                    name="visibility"
                    value="scheduled"
                    className="mt-1 h-4 w-4 border-zinc-700 bg-black focus:ring-indigo-500"
                  />
                  <span>
                    Auto-schedule for peak engagement. Optionally override with custom slot.
                  </span>
                </label>

                <div className="grid gap-4 border-t border-zinc-800/60 pt-4 md:grid-cols-2">
                  <div>
                    <label className="block text-xs uppercase tracking-wide text-zinc-500">
                      Schedule Strategy
                    </label>
                    <select
                      name="scheduleStrategy"
                      defaultValue="best-time"
                      className="mt-2 w-full rounded-lg border border-zinc-800 bg-black/60 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="best-time">Auto prime-time</option>
                      <option value="fixed">Manual publish datetime</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wide text-zinc-500">
                      Manual Publish DateTime
                    </label>
                    <input
                      type="datetime-local"
                      name="publishAt"
                      className="mt-2 w-full rounded-lg border border-zinc-800 bg-black/60 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wide text-zinc-500">
                      Preferred Days (0-6)
                    </label>
                    <input
                      name="days"
                      placeholder="e.g. 1,3,5"
                      className="mt-2 w-full rounded-lg border border-zinc-800 bg-black/60 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wide text-zinc-500">
                      Preferred Time (HH:MM)
                    </label>
                    <input
                      name="timeOfDay"
                      placeholder="21:00"
                      className="mt-2 w-full rounded-lg border border-zinc-800 bg-black/60 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              </fieldset>

              <div className="flex items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold uppercase tracking-widest text-white shadow-lg shadow-indigo-500/40 transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-black disabled:cursor-not-allowed disabled:bg-indigo-500/50"
                >
                  {submitting ? "Processing..." : "Trigger Automation"}
                </button>
                <p className="text-xs text-zinc-500">
                  OAuth creds & playlist ID configured via environment variables.
                </p>
              </div>

              {message && <StatusBanner variant="success" message={message} />}
              {error && <StatusBanner variant="error" message={error} />}
            </div>
          </form>

          <aside className="space-y-6">
            <section className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-6">
              <h3 className="text-lg font-semibold">Latest Delivery</h3>
              {latestSuccess ? (
                <div className="mt-4 space-y-2 text-sm text-zinc-300">
                  <p>
                    Video ID:{" "}
                    <a
                      href={latestSuccess.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-400 underline"
                    >
                      {latestSuccess.videoId}
                    </a>
                  </p>
                  <p>Published: {formatRelative(latestSuccess.publishedAt)}</p>
                  <p>Logged: {formatRelative(latestSuccess.loggedAt)}</p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-zinc-500">No uploads logged yet.</p>
              )}
            </section>

            <section className="rounded-2xl border border-zinc-800 bg-zinc-950/50 p-6">
              <h3 className="text-lg font-semibold">Compliance Guardrails</h3>
              <ul className="mt-4 space-y-3 text-sm text-zinc-400">
                <li>• rejects videos outside 5-10 minute cinematic run-time.</li>
                <li>• enforces Full HD 16:9 masters & balanced stereo mix.</li>
                <li>• auto-injects legal disclaimer and filters restricted language.</li>
                <li>• attaches verified cinematic thumbnails within spec.</li>
                <li>• retries uploads, logs audit trail, and attaches to playlist.</li>
              </ul>
            </section>
          </aside>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-black/40 p-8">
          <div className="flex items-baseline justify-between">
            <h2 className="text-2xl font-semibold">Upload History</h2>
            <button
              onClick={fetchHistory}
              className="text-xs uppercase tracking-wide text-indigo-400 hover:text-indigo-300"
            >
              Refresh
            </button>
          </div>
          <HistoryTable entries={history} />
        </section>
      </main>
    </div>
  );
}

function StatusBanner({ message, variant }: { message: string; variant: "success" | "error" }) {
  return (
    <div
      className={`rounded-lg border px-4 py-3 text-sm ${
        variant === "success"
          ? "border-emerald-500/40 bg-emerald-500/20 text-emerald-200"
          : "border-rose-500/40 bg-rose-500/20 text-rose-200"
      }`}
    >
      {message}
    </div>
  );
}

function formatRelative(value?: string) {
  if (!value) return "N/A";
  const date = new Date(value);
  return date.toLocaleString();
}

function HistoryTable({ entries }: { entries: HistoryEntry[] }) {
  if (entries.length === 0) {
    return <p className="mt-6 text-sm text-zinc-500">No upload attempts logged yet.</p>;
  }

  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-zinc-800 shadow-inner shadow-black/40">
      <table className="min-w-full divide-y divide-zinc-800 text-sm">
        <thead className="bg-black/40 uppercase tracking-wide text-zinc-500">
          <tr>
            <th className="px-4 py-3 text-left">Request</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Video</th>
            <th className="px-4 py-3 text-left">Published</th>
            <th className="px-4 py-3 text-left">Logged</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-900 bg-black/30 text-zinc-300">
          {entries.map((entry) => (
            <tr key={entry.requestId}>
              <td className="px-4 py-3 font-mono text-xs text-zinc-500">{entry.requestId}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2 py-1 text-xs font-semibold ${
                    entry.status === "success"
                      ? "bg-emerald-500/20 text-emerald-200"
                      : "bg-rose-500/20 text-rose-200"
                  }`}
                >
                  {entry.status}
                </span>
                {entry.errors && entry.errors.length > 0 && (
                  <p className="mt-1 max-w-xs text-[11px] text-rose-200/70">
                    {entry.errors.join(", ")}
                  </p>
                )}
              </td>
              <td className="px-4 py-3">
                {entry.videoUrl ? (
                  <a
                    href={entry.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-400 underline"
                  >
                    {entry.videoId}
                  </a>
                ) : (
                  <span className="text-xs text-zinc-500">—</span>
                )}
              </td>
              <td className="px-4 py-3 text-xs text-zinc-400">{formatRelative(entry.publishedAt)}</td>
              <td className="px-4 py-3 text-xs text-zinc-400">{formatRelative(entry.loggedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
