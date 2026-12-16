import { useSelector } from "react-redux";
import type { RootState } from "../store";
import { Navigate, Outlet } from "react-router-dom";

export const PublicLayout = () => {
  const { user, loading } = useSelector((state: RootState) => state.auth);
  if (loading) return <div>Loading...</div>;
  if (user) {
    return <Navigate to="/app/dashboard" replace />;
  }
  return (
    <div className="flex w-full min-h-dvh bg-background">
      <div className="hidden md:flex md:w-1/2 lg:w-[55%] flex-col justify-between bg-surface p-10 lg:p-16 text-slate-900">
        <div>
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-medium text-indigo-600">
            URL SHORTENER
          </span>

          <div className="mt-24 max-w-xl">
            <h1 className="mt-8 text-4xl font-semibold leading-tight lg:text-5xl">
              Long links.
              <br />
              <span className="text-indigo-600">Made shorter.</span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-slate-500">
              Turn long, complicated URLs into short, easy-to-share links. Keep
              your links organized and access them whenever you need.
            </p>
          </div>

          <div className="mt-14 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-medium text-slate-900">Create Short Links</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Convert lengthy URLs into clean, compact links that are easy to
                share.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-medium text-slate-900">Custom Aliases</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Create memorable links with custom names that are easy to
                recognize.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-medium text-slate-900">Manage Your Links</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                View, organize, and manage all your shortened links from one
                place.
              </p>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} URL Shortener. Short links, simpler
          sharing.
        </p>
      </div>

      <div className="w-full md:w-1/2 ">
        <Outlet />
      </div>
    </div>
  );
};
