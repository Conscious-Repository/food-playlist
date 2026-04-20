import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Repeat, MapPin, Calendar, Pause, Play, XCircle } from "lucide-react";
import { formatDate, formatCents } from "@/lib/utils";
import { api, getAuthToken } from "@/lib/api";
import type { Subscription } from "@/types";

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const token = getAuthToken();

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api.getSubscriptions()
      .then(({ subscriptions }) => setSubscriptions(subscriptions))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (!token) {
    return (
      <div className="rounded-xl border border-border bg-muted/50 p-12 text-center space-y-3">
        <Repeat className="h-10 w-10 text-muted-foreground mx-auto opacity-50" />
        <h2 className="font-display text-xl font-semibold">Sign in to view subscriptions</h2>
        <p className="text-muted-foreground">
          Track and manage your recurring food subscriptions.
        </p>
        <Link
          to="/preferences"
          className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-3xl font-bold">My Subscriptions</h1>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-secondary rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const activeSubscriptions = subscriptions.filter((s) => s.status === "active");
  const pausedSubscriptions = subscriptions.filter((s) => s.status === "paused");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold mb-1">My Subscriptions</h1>
        <p className="text-muted-foreground">
          {subscriptions.length === 0
            ? "No active subscriptions yet."
            : `${activeSubscriptions.length} active, ${pausedSubscriptions.length} paused`}
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {subscriptions.length === 0 && (
        <div className="rounded-xl border border-border bg-muted/50 p-12 text-center space-y-3">
          <Repeat className="h-10 w-10 text-muted-foreground mx-auto opacity-50" />
          <h2 className="font-display text-xl font-semibold">No subscriptions yet</h2>
          <p className="text-muted-foreground">
            Browse producers and subscribe to start receiving recurring deliveries.
          </p>
          <Link
            to="/browse"
            className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            Browse Producers
          </Link>
        </div>
      )}

      {subscriptions.map((sub) => (
        <div
          key={sub.id}
          className="rounded-xl border border-border bg-card p-5 space-y-3"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-display text-lg font-semibold">
                  {sub.producer?.name || "Producer"}
                </h3>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    sub.status === "active"
                      ? "bg-success/10 text-success"
                      : sub.status === "paused"
                      ? "bg-warning/10 text-warning"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {sub.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Repeat className="h-3.5 w-3.5" />
                  {sub.frequency}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Next: {formatDate(sub.next_delivery_date)}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              {sub.status === "active" ? (
                <button
                  onClick={() => {
                    api.updateSubscription(sub.id, { status: "paused" }).then(() => {
                      setSubscriptions((subs) =>
                        subs.map((s) =>
                          s.id === sub.id ? { ...s, status: "paused" as const } : s,
                        ),
                      );
                    });
                  }}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary"
                >
                  Pause
                </button>
              ) : (
                <button
                  onClick={() => {
                    api.updateSubscription(sub.id, { status: "active" }).then(() => {
                      setSubscriptions((subs) =>
                        subs.map((s) =>
                          s.id === sub.id ? { ...s, status: "active" as const } : s,
                        ),
                      );
                    });
                  }}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary"
                >
                  Resume
                </button>
              )}
              <button
                onClick={() => {
                  api.cancelSubscription(sub.id).then(() => {
                    setSubscriptions((subs) => subs.filter((s) => s.id !== sub.id));
                  });
                }}
                className="rounded-md border border-destructive/30 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/5"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
