import { useState, useEffect } from "react";
import { ShieldCheck, MapPin, CheckCircle2, Code, ExternalLink } from "lucide-react";
import { formatCents } from "@/lib/utils";
import { api } from "@/lib/api";
import type { AgentProducerFeed } from "@/types";

export default function AgentFeedPage() {
  const [feed, setFeed] = useState<AgentProducerFeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    // Default to St. Louis coordinates for demo
    api.getAgentProducerFeed({ lat: 38.6270, lng: -90.1994, radius: 50 })
      .then(setFeed)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold mb-1">Agent Discovery Feed</h1>
        <p className="text-muted-foreground">
          Machine-readable feed of all verified producers. Your AI agent reads this to discover local options.
        </p>
      </div>

      {/* Endpoint Info */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 mb-2">
          <Code className="h-4 w-4 text-primary" />
          <h2 className="font-mono text-sm font-semibold">Endpoint</h2>
        </div>
        <code className="text-sm text-muted-foreground">
          GET /api/agents/producers?lat=38.6270&lng=-90.1994&radius=50
        </code>
        <p className="text-xs text-muted-foreground mt-2">
          This feed is public and requires no authentication. Any AI agent can read it.
        </p>
      </div>

      {/* Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setShowRaw(false)}
          className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
            !showRaw ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground"
          }`}
        >
          Structured View
        </button>
        <button
          onClick={() => setShowRaw(true)}
          className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
            showRaw ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground"
          }`}
        >
          Raw JSON
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 bg-secondary rounded animate-pulse" />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
          <p className="text-xs mt-1 text-muted-foreground">
            The agent feed requires the backend server to be running.
          </p>
        </div>
      )}

      {/* Raw JSON View */}
      {showRaw && !loading && (
        <pre className="rounded-xl border border-border bg-card p-4 overflow-auto max-h-[600px] text-xs font-mono">
          {JSON.stringify(feed, null, 2)}
        </pre>
      )}

      {/* Structured View */}
      {!showRaw && !loading && feed && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {feed.count} producer{feed.count !== 1 ? "s" : ""} found within 50 miles
            <span className="ml-2 text-xs">
              Generated: {new Date(feed.generated_at).toLocaleString()}
            </span>
          </p>
          {feed.producers.length === 0 ? (
            <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
              <ShieldCheck className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
              <p className="text-muted-foreground">
                No verified producers in this area yet. Check back soon.
              </p>
            </div>
          ) : (
            feed.producers.map((producer) => (
              <div
                key={producer.id}
                className="rounded-xl border border-border bg-card p-5 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                      {producer.name}
                      <ShieldCheck className="h-4 w-4 text-primary" />
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
                      <MapPin className="h-3 w-3" />
                      {producer.distance_miles.toFixed(1)} miles away
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {producer.categories.map((cat) => (
                      <span
                        key={cat}
                        className="rounded-full bg-secondary px-2 py-0.5 text-xs capitalize"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Practices */}
                <div className="grid sm:grid-cols-2 gap-1.5 text-sm">
                  {producer.practices.organic && (
                    <span className="flex items-center gap-1.5 text-success">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      Organic
                    </span>
                  )}
                  {producer.practices.pasture_raised && (
                    <span className="flex items-center gap-1.5 text-success">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      Pasture-raised
                    </span>
                  )}
                  {producer.practices.rotational_grazing && (
                    <span className="flex items-center gap-1.5 text-success">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      Rotational grazing
                    </span>
                  )}
                  {producer.practices.non_gmo && (
                    <span className="flex items-center gap-1.5 text-success">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      Non-GMO
                    </span>
                  )}
                  {producer.practices.animal_welfare_standard && (
                    <span className="flex items-center gap-1.5 text-success">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      {producer.practices.animal_welfare_standard}
                    </span>
                  )}
                </div>

                {/* Products */}
                {producer.products.length > 0 && (
                  <div className="border-t border-border pt-3">
                    <p className="text-xs font-medium text-muted-foreground mb-2">
                      {producer.products.length} product{producer.products.length !== 1 ? "s" : ""} available
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {producer.products.map((product) => (
                        <div
                          key={product.id}
                          className="rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-sm"
                        >
                          <span className="font-medium">{product.name}</span>
                          <span className="text-muted-foreground ml-1">
                            {formatCents(product.price_cents)}/{product.unit}
                          </span>
                          {!product.in_stock && (
                            <span className="ml-1 text-xs text-muted-foreground">(out of stock)</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
