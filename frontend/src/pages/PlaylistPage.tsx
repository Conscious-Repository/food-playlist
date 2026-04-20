import { Link } from "react-router-dom";
import { ShoppingBag, Plus, Calendar } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function PlaylistPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold mb-1">My Playlist</h1>
        <p className="text-muted-foreground">
          Your consolidated view of all active subscriptions and upcoming deliveries.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-muted/50 p-12 text-center space-y-3">
        <ShoppingBag className="h-10 w-10 text-muted-foreground mx-auto opacity-50" />
        <h2 className="font-display text-xl font-semibold">Your playlist is empty</h2>
        <p className="text-muted-foreground text-sm max-w-md mx-auto">
          Subscribe to producers to build your playlist. Your AI agent will use this to manage your recurring food deliveries.
        </p>
        <Link
          to="/browse"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
          Add to Playlist
        </Link>
      </div>

      {/* Upcoming Deliveries */}
      <section>
        <h2 className="font-display text-xl font-semibold mb-4">Upcoming Deliveries</h2>
        <div className="rounded-xl border border-border bg-card p-6 text-center">
          <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
          <p className="text-muted-foreground text-sm">No upcoming deliveries scheduled.</p>
        </div>
      </section>
    </div>
  );
}
