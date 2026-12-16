import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Url } from "../../types/url";
import { urlApi } from "../../api/url.api";
import { BACKEND_REDIRECT_URL } from "../../constants";
import {
  TbCopy,
  TbExternalLink,
  TbLinkOff,
  TbTrash,
  TbCalendar,
  TbChartBar,
  TbLogout2,
  TbLink,
} from "react-icons/tb";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Link } from "react-router-dom";
import { authApi } from "../../api/auth.api";

const Dashboard = () => {
  const [originalUrl, setOriginalUrl] = useState("");
  const [urls, setUrls] = useState<Url[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUrl, setSelectedUrl] = useState<Url | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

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
        setUrls((prev) => prev.filter((url) => url.id !== id));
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

  const logout = async () => {
    await authApi.logout();
    toast.success("Logged out successfully");
    setTimeout(() => {
      window.location.href = "/login";
    }, 500);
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
          <div className="flex items-center justify-center md:w-14 w-10 aspect-square rounded-full bg-primary mb-2 text-white text-2xl ">
            <TbLink />
          </div>
          <div>
            <h1 className="md:text-3xl text-xl font-bold">URL Shortener</h1>
            <p className="text-foreground-muted md:text-base text-xs">
              Create, manage and share your shortened links.
            </p>
          </div>
        </div>
        <div className="px-4 md:px-6 py-4 border-b border-surface-muted flex items-center justify-between gap-3">
          <div className="text-foreground-muted text-sm">
            Manage your URLs and track their performance with ease.{" "}
            <Link to="/app/analytics" className="text-primary hover:underline">
              View Analytics
            </Link>
          </div>
          <Button
            variant="secondary"
            onClick={() => setLogoutModalOpen(true)}
            className="flex items-center gap-2"
          >
            <TbLogout2 size={18} />
            Logout
          </Button>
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
                    key={url.id}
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
                            onClick={() => {
                              setSelectedUrl(url);
                              setShowDeleteModal(true);
                            }}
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
        <Modal
          isOpen={showDeleteModal}
          onClose={() => {
            if (!loading) {
              setShowDeleteModal(false);
            }
          }}
          size="md"
          title="Delete URL"
        >
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="md:w-11 w-8 aspect-square md:text-xl text-sm rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <TbTrash className="text-red-600" />
              </div>

              <div>
                <h3 className="font-semibold md:text-base text-sm text-foreground">
                  Are you sure you want to delete this URL?
                </h3>

                <p className="md:text-sm text-xs text-foreground-muted mt-1">
                  This action cannot be undone. Your url will be permanently
                  removed.
                </p>
              </div>
            </div>

            <div className="bg-surface-muted/10 border border-surface-muted rounded-lg p-3">
              <p className="font-medium md:text-sm text-xs">
                {selectedUrl?.originalUrl || "_"}
              </p>

              <p className="md:text-sm text-xs text-foreground-muted mt-1 line-clamp-2">
                {selectedUrl?.shortCode
                  ? `${BACKEND_REDIRECT_URL}/${selectedUrl.shortCode}`
                  : "_"}
              </p>
            </div>
            {/* Footer */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={loading}
              >
                Cancel
              </Button>

              <Button
                variant="danger"
                onClick={() => {
                  deleteUrl(selectedUrl?.id || "");
                  setShowDeleteModal(false);
                }}
                disabled={loading}
              >
                {loading ? "Deleting..." : "Delete Url"}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Logout Modal */}
        <Modal
          isOpen={logoutModalOpen}
          onClose={() => setLogoutModalOpen(false)}
          size="sm"
          title="Logout"
        >
          <div className="space-y-5">
            <p className="text-foreground-muted">
              Are you sure you want to logout?
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setLogoutModalOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="danger" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default Dashboard;
