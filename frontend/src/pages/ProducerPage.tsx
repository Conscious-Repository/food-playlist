import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  ShieldCheck,
  Package,
  Truck,
  ShoppingBag,
  CheckCircle2,
} from "lucide-react";
import { cn, formatCents } from "@/lib/utils";
import { api } from "@/lib/api";
import type { Producer, Product } from "@/types";

export default function ProducerPage() {
  const { slug } = useParams<{ slug: string }>();
  const [producer, setProducer] = useState<Producer | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<{ productId: string; quantity: number }[]>([]);
  const [subscribeFreq, setSubscribeFreq] = useState<"weekly" | "biweekly" | "monthly">("biweekly");

  useEffect(() => {
    if (!slug) return;
    Promise.all([
      api.getProducer(slug),
      api.getProducerProducts(slug),
    ])
      .then(([prod, prodData]) => {
        setProducer(prod);
        setProducts(prodData.products);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-secondary rounded w-1/3" />
        <div className="h-4 bg-secondary rounded w-2/3" />
        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-32 bg-secondary rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !producer) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
        <p className="text-destructive">Producer not found or error loading: {error}</p>
        <Link to="/browse" className="mt-2 inline-block text-sm text-primary underline">
          Back to browse
        </Link>
      </div>
    );
  }

  const inStockProducts = products.filter((p) => p.in_stock);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-6">
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-2">
            {producer.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                <ShieldCheck className="h-3 w-3" />
                Verified
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">{producer.name}</h1>
          <p className="text-muted-foreground leading-relaxed">{producer.description}</p>

          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {producer.location.address}
            </span>
            <span className="flex items-center gap-1">
              <Truck className="h-4 w-4" />
              Delivers within {producer.delivery_radius_miles} miles
            </span>
          </div>
        </div>

        {/* Subscribe CTA */}
        <div className="sm:w-72 rounded-xl border border-border bg-card p-5 space-y-4 shrink-0">
          <h3 className="font-display font-semibold">Subscribe</h3>
          <div className="space-y-2">
            {(["weekly", "biweekly", "monthly"] as const).map((freq) => (
              <label key={freq} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="frequency"
                  checked={subscribeFreq === freq}
                  onChange={() => setSubscribeFreq(freq)}
                  className="accent-primary"
                />
                <span className="text-sm capitalize">{freq.replace("bi", "bi-")}</span>
              </label>
            ))}
          </div>
          <Link
            to="/preferences"
            className="block w-full rounded-lg bg-primary py-2.5 text-center text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Subscribe to {producer.name}
          </Link>
          <p className="text-xs text-center text-muted-foreground">
            Set your preferences to subscribe
          </p>
        </div>
      </div>

      {/* Practice Details */}
      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-display text-lg font-semibold mb-4">How they farm</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {producer.practices.organic && (
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>Certified Organic</span>
            </div>
          )}
          {producer.practices.pasture_raised && (
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>Pasture-raised</span>
            </div>
          )}
          {producer.practices.rotational_grazing && (
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>Rotational grazing</span>
            </div>
          )}
          {producer.practices.non_gmo && (
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>Non-GMO</span>
            </div>
          )}
          {producer.practices.animal_welfare_standard && (
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>{producer.practices.animal_welfare_standard}</span>
            </div>
          )}
          {producer.practices.livestock_diet.length > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>Diet: {producer.practices.livestock_diet.join(", ")}</span>
            </div>
          )}
          {producer.practices.crop_inputs.length > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>No: {producer.practices.crop_inputs.join(", ")}</span>
            </div>
          )}
        </div>
        {producer.practices.notes && (
          <p className="mt-4 text-sm text-muted-foreground italic border-t border-border pt-3">
            "{producer.practices.notes}"
          </p>
        )}
      </section>

      {/* Products */}
      <section>
        <h2 className="font-display text-xl font-semibold mb-4">
          Available products
          <span className="ml-2 text-sm font-normal text-muted-foreground">
            ({inStockProducts.length} in stock)
          </span>
        </h2>
        {inStockProducts.length === 0 ? (
          <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
            <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="text-muted-foreground">No products available right now.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {inStockProducts.map((product) => (
              <div
                key={product.id}
                className="rounded-xl border border-border bg-card p-4 space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-sm">{product.name}</h3>
                    <p className="text-xs text-muted-foreground capitalize">
                      {product.subcategory || product.category}
                    </p>
                  </div>
                  <span className="font-semibold text-sm">
                    {formatCents(product.price_cents)}/{product.unit}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {product.description}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => {
                      setCart((c) => [
                        ...c.filter((x) => x.productId !== product.id),
                        { productId: product.id, quantity: 1 },
                      ]);
                    }}
                    className="flex-1 rounded-md bg-primary/10 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                  >
                    Add to subscription
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Certifications */}
      {producer.certifications.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-semibold mb-4">Certifications</h2>
          <div className="flex flex-wrap gap-3">
            {producer.certifications.map((cert) => (
              <div
                key={cert.name}
                className={cn(
                  "rounded-lg border px-4 py-2",
                  cert.verified
                    ? "border-primary/30 bg-primary/5"
                    : "border-border bg-card",
                )}
              >
                <span className="font-medium text-sm">{cert.name}</span>
                <span className="text-xs text-muted-foreground ml-2">
                  {cert.issuing_body}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
