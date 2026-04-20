import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, CheckCircle, XCircle, Clock } from "lucide-react";
import { formatDate, formatCents } from "@/lib/utils";
import { api, getAuthToken } from "@/lib/api";
import type { Order } from "@/types";

const STATUS_CONFIG: Record<Order["status"], { label: string; class: string; icon: typeof Clock }> = {
  draft: { label: "Draft", class: "bg-muted text-muted-foreground", icon: Clock },
  pending_approval: { label: "Pending Approval", class: "bg-warning/10 text-warning", icon: Clock },
  approved: { label: "Approved", class: "bg-success/10 text-success", icon: CheckCircle },
  processing: { label: "Processing", class: "bg-primary/10 text-primary", icon: Clock },
  dispatched: { label: "Dispatched", class: "bg-primary/10 text-primary", icon: Clock },
  delivered: { label: "Delivered", class: "bg-success/10 text-success", icon: CheckCircle },
  cancelled: { label: "Cancelled", class: "bg-muted text-muted-foreground", icon: XCircle },
  issue: { label: "Issue", class: "bg-destructive/10 text-destructive", icon: XCircle },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const token = getAuthToken();

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api.getOrders({ limit: 20 })
      .then(({ orders }) => setOrders(orders))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (!token) {
    return (
      <div className="rounded-xl border border-border bg-muted/50 p-12 text-center space-y-3">
        <ClipboardList className="h-10 w-10 text-muted-foreground mx-auto opacity-50" />
        <h2 className="font-display text-xl font-semibold">Sign in to view orders</h2>
        <Link to="/preferences" className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold mb-1">Order History</h1>
        <p className="text-muted-foreground">Track and approve your food orders.</p>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>
      )}

      {loading && (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-secondary rounded-xl animate-pulse" />
          ))}
        </div>
      )}

      {!loading && orders.length === 0 && (
        <div className="rounded-xl border border-border bg-muted/50 p-12 text-center">
          <ClipboardList className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-50" />
          <p className="text-muted-foreground">No orders yet. Subscribe to producers to get started.</p>
        </div>
      )}

      {!loading && orders.map((order) => {
        const cfg = STATUS_CONFIG[order.status];
        const StatusIcon = cfg.icon;
        return (
          <div key={order.id} className="rounded-xl border border-border bg-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">
                  Order from {order.producer?.name || "Producer"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {formatDate(order.delivery_date)} — {order.delivery_type}
                </p>
              </div>
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${cfg.class}`}>
                <StatusIcon className="h-3 w-3" />
                {cfg.label}
              </span>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {order.items.map((item) => (
                <span key={item.id} className="text-muted-foreground">
                  {item.quantity}x {item.product?.name || "Item"} — {formatCents(item.price_cents * item.quantity)}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="font-semibold text-sm">Total: {formatCents(order.total_cents)}</span>
              {order.status === "pending_approval" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => api.approveOrder(order.id).then(() => {
                      setOrders((ords) => ords.map((o) => o.id === order.id ? { ...o, status: "approved" as const } : o));
                    })}
                    className="rounded-md bg-success px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-success/90"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => api.cancelOrder(order.id).then(() => {
                      setOrders((ords) => ords.map((o) => o.id === order.id ? { ...o, status: "cancelled" as const } : o));
                    })}
                    className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary"
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
