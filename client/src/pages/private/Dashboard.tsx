import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Url } from "../../types/url";
import { urlApi } from "../../api/url.api";
import { BACKEND_REDIRECT_URL } from "../../constants";
import {
  TbCopy,
  TbExternalLink,
  TbLink,
  TbLinkOff,
  TbTrash,
  TbCalendar,
  TbChartBar,
} from "react-icons/tb";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";

const Dashboard = () => {
  const [originalUrl, setOriginalUrl] = useState("");
  const [urls, setUrls] = useState<Url[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
    }).format(new Date(date));

  const fetchUrls = async () => {
    try {
      setLoading(true);

      const res = await urlApi.getUrls();

      if (!res.data) {
        throw new Error(res.message || "Failed to fetch URLs");
      }

      setUrls(res.data.urls);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  const createUrl = async () => {
    if (!originalUrl.trim()) {
      toast.error("Please enter a URL");
      return;
    }

    try {
      setCreating(true);

      const res = await urlApi.create({
        originalUrl: originalUrl.trim(),
      });

      if (!res?.success) {
        throw new Error(res.message || "Failed to create URL");
      }

      toast.success(res.message);
      setOriginalUrl("");

      await fetchUrls();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setCreating(false);
    }
  };

  const deleteUrl = async (id: string) => {
    try {
      const res = await urlApi.delete(id);

      if (res?.success) {
        toast.success(res.message);
        setUrls((prev) => prev.filter((url) => url._id !== id));
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy URL");
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUrls();
  }, []);

  return (
    <div className="w-full h-full min-h-screen bg-surface-muted/10">
      <div className="max-w-2xl mx-auto border-r border-l border-surface-muted min-h-screen bg-white">
        {/* Header */}
        <div className="px-4 md:px-6 py-4 border-b border-surface-muted flex items-center gap-4 justify-start sticky top-0 bg-white z-10">
          <div className="flex items-center justify-center md:w-14 w-10 aspect-square rounded-full bg-primary mb-2 text-white text-2xl">
            <TbLink />
          </div>
          <div>
            <h1 className="md:text-3xl text-xl font-bold">URL Shortener</h1>
            <p className="text-foreground-muted md:text-base text-xs">
              Create, manage and share your shortened links.
            </p>
          </div>
        </div>
        {/* Create New URL */}
        <div className="px-4 md:px-6 py-4 border-b border-surface-muted bg-surface-muted/20">
          <div className="flex md:flex-row flex-col w-full gap-3 items-center justify-between">
            <Input
              value={originalUrl}
              className="w-full"
              onChange={(e) => setOriginalUrl(e.target.value)}
              placeholder="https://example.com"
            />
            <Button
              onClick={createUrl}
              disabled={creating || !originalUrl.trim()}
              className="shrink-0 md:w-auto w-full"
            >
              {creating ? "Creating..." : "Shorten URL"}
            </Button>
          </div>
        </div>
        {/* URL List */}
        <div className="  bg-white min-h-80">
          {loading ? (
            <div className="border-b border-surface-muted flex flex-col gap-3 h-80 items-center justify-center py-4 px-4 md:px-6 ">
              <div className="animate-spin rounded-full h-8 w-8 border-b  border-primary" />
              <p className="text-foreground-muted text-sm">Loading ...</p>
            </div>
          ) : urls.length === 0 ? (
            <div className="border-b border-surface-muted flex flex-col gap-3 h-80 items-center justify-center px-4 md:px-6 py-4">
              <div className="flex items-center justify-center md:w-14 w-10 aspect-square rounded-full bg-surface-muted mb-2 text-foreground text-2xl">
                <TbLinkOff />
              </div>
              <p className="text-foreground-muted text-sm">
                No URLs found. Create one above.
              </p>
            </div>
          ) : (
            <div>
              {urls.map((url) => {
                const shortUrl = `${BACKEND_REDIRECT_URL}/${url.shortCode}`;

                return (
                  <div
                    key={url._id}
                    className=" border-b border-surface-muted bg-surface px-6 py-3 "
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-sm font-semibold text-foreground"
                        title={url.originalUrl}
                      >
                        {url.originalUrl}
                      </p>
                      <a
                        href={shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        {shortUrl}
                        <TbExternalLink size={15} />
                      </a>

                      <div className=" flex items-center justify-between gap-3 text-xs text-foreground-muted">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <TbChartBar size={14} />
                            <span>
                              <b>{url.clicks}</b> <i>clicks</i>
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <TbCalendar size={14} />
                            <span>{formatDate(url.createdAt.toString())}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => copyUrl(shortUrl)}
                            className="rounded-xl p-2 text-foreground-muted transition hover:bg-primary/10 hover:text-primary cursor-pointer"
                            title="Copy"
                          >
                            <TbCopy size={18} />
                          </button>

                          <button
                            onClick={() => deleteUrl(url._id)}
                            className="rounded-xl p-2 text-foreground-muted transition hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
                            title="Delete"
                          >
                            <TbTrash size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
