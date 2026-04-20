import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MapPin, ShieldCheck, ChevronDown } from "lucide-react";
import { cn, formatDistance } from "@/lib/utils";
import { api } from "@/lib/api";
import type { Producer } from "@/types";

const CATEGORIES = [
  "all",
  "meat",
  "produce",
  "dairy",
  "eggs",
  "honey",
  "pantry",
  "beverages",
] as const;

export default function BrowsePage() {
  const [producers, setProducers] = useState<Producer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  useEffect(() => {
    api.getProducers()
      .then(({ producers }) => setProducers(producers))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = producers.filter((p) => {
    const catMatch =
      selectedCategory === "all" ||
      p.categories.includes(selectedCategory as Producer["categories"][number]);
    const verifiedMatch = !verifiedOnly || p.verified;
    return catMatch && verifiedMatch;
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2">
          Browse Producers
        </h1>
        <p className="text-muted-foreground">
          Verified local producers with machine-readable practice data.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm font-medium capitalize transition-colors",
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer ml-auto">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          <ShieldCheck className="h-4 w-4" />
          Verified only
        </label>
      </div>

      {/* Producer Grid */}
      {loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-5 animate-pulse">
              <div className="h-4 bg-secondary rounded w-1/2 mb-3" />
              <div className="h-3 bg-secondary rounded w-3/4 mb-2" />
              <div className="h-3 bg-secondary rounded w-2/3" />
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <p className="text-destructive text-sm">Failed to load producers: {error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 text-sm text-primary underline"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="rounded-xl border border-border bg-muted/50 p-12 text-center">
          <p className="text-muted-foreground">
            {producers.length === 0
              ? "No producers registered yet. Check back soon!"
              : "No producers match your filters."}
          </p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((producer) => (
            <Link
              key={producer.id}
              to={`/producer/${producer.slug}`}
              className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-sm hover:shadow-primary/5"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-display text-lg font-semibold group-hover:text-primary transition-colors">
                  {producer.name}
                </h3>
                {producer.verified && (
                  <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                )}
              </div>

              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                {producer.description}
              </p>

              <div className="flex flex-wrap gap-1 mb-3">
                {producer.categories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium capitalize text-muted-foreground"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {producer.location.address.split(",")[0]}
              </div>

              {producer.certifications.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {producer.certifications
                    .filter((c) => c.verified)
                    .map((cert) => (
                      <span
                        key={cert.name}
                        className="rounded bg-primary/10 px-1.5 py-0.5 text-xs text-primary"
                      >
                        {cert.name}
                      </span>
                    ))}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
