import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Url } from "../../types/url";
import { urlApi } from "../../api/url.api";
import { BACKEND_REDIRECT_URL } from "../../constants";

const Dashboard = () => {
  const [originalUrl, setOriginalUrl] = useState("");
  const [urls, setUrls] = useState<Url[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const fetchUrls = async () => {
    setLoading(true);

    const res = await urlApi.getUrls();

    if (res.data) {
      setUrls(res.data.urls);
    } else {
      toast.error(res.message);
    }

    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUrls();
  }, []);

  const createUrl = async () => {
    if (!originalUrl.trim()) {
      toast.error("Please enter a URL");
      return;
    }

    setCreating(true);

    const res = await urlApi.create({
      originalUrl,
    });

    toast.success(res.message);
    setOriginalUrl("");
    fetchUrls();

    setCreating(false);
  };

  const deleteUrl = async (id: string) => {
    const res = await urlApi.delete(id);

    if (res.data) {
      toast.success("URL deleted");
      setUrls((prev) => prev.filter((url) => url._id !== id));
    } else {
      toast.error(res.message);
    }
  };

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    toast.success("Copied");
  };

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(date));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-foreground">URL Shortener</h1>

        <p className="mt-2 text-sm text-foreground-muted">
          Create, manage and share your shortened links.
        </p>
      </div>

      {/* Create URL */}
      <div className="mb-10 rounded-2xl border border-surface-muted bg-surface p-5">
        <div className="flex flex-col gap-3 md:flex-row">
          <input
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            placeholder="https://example.com"
            className="h-12 flex-1 rounded-xl border border-surface-muted bg-background px-4 outline-none transition focus:border-primary"
          />

          <button
            onClick={createUrl}
            disabled={creating}
            className="h-12 rounded-xl bg-primary px-6 font-medium text-background transition-opacity disabled:opacity-60"
          >
            {creating ? "Creating..." : "Shorten URL"}
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-surface-muted bg-surface p-10 text-center text-foreground-muted">
          Loading URLs...
        </div>
      )}

      {/* Empty */}
      {!loading && urls.length === 0 && (
        <div className="rounded-2xl border border-surface-muted bg-surface p-12 text-center">
          <h2 className="text-lg font-semibold text-foreground">No URLs yet</h2>

          <p className="mt-2 text-sm text-foreground-muted">
            Create your first shortened URL above.
          </p>
        </div>
      )}

      {/* Cards */}
      {!loading && urls.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {urls.map((url) => {
            const shortUrl = `${BACKEND_REDIRECT_URL}/${url.shortCode}`;

            return (
              <div
                key={url._id}
                className="rounded-2xl border border-surface-muted bg-surface p-5"
              >
                {/* Original URL */}
                <div>
                  <p className="mb-1 text-xs uppercase tracking-wide text-foreground-muted">
                    Original URL
                  </p>

                  <p
                    className="truncate text-sm text-foreground"
                    title={url.originalUrl}
                  >
                    {url.originalUrl}
                  </p>
                </div>

                {/* Short URL */}
                <div className="mt-5">
                  <p className="mb-1 text-xs uppercase tracking-wide text-foreground-muted">
                    Short URL
                  </p>

                  <a
                    href={shortUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block truncate font-medium text-primary hover:underline"
                  >
                    {shortUrl}
                  </a>
                </div>

                {/* Stats */}
                <div className="mt-6 flex items-center justify-between rounded-xl border border-surface-muted bg-background px-4 py-3">
                  <div>
                    <p className="text-xs text-foreground-muted">Clicks</p>

                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {url.clicks}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-foreground-muted">Created</p>

                    <p className="mt-1 text-sm text-foreground">
                      {formatDate(url.createdAt.toString())}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => copyUrl(shortUrl)}
                    className="flex-1 rounded-xl border border-primary px-4 py-2 font-medium text-primary transition hover:bg-primary hover:text-background"
                  >
                    Copy
                  </button>

                  <button
                    onClick={() => deleteUrl(url._id)}
                    className="flex-1 rounded-xl border border-surface-muted px-4 py-2 font-medium text-foreground transition hover:bg-surface-muted"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
