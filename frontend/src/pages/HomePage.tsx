import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Utensils, Repeat, Bot } from "lucide-react";

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/5 via-card to-accent/5 border border-border px-6 py-12 sm:px-12 sm:py-20 text-center">
        <div className="relative z-10 max-w-3xl mx-auto">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-4 leading-tight">
            Your food playlist, curated by your AI agent.
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Food Playlist connects your AI agent with verified local producers. Set your preferences once — your agent handles the rest.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/browse"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Browse Local Producers
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/preferences"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-6 py-3 text-base font-medium text-foreground transition-colors hover:bg-secondary"
            >
              Set Your Preferences
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-center mb-8">
          How it works
        </h2>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Set your values",
              desc: "Tell us your dietary needs, value priorities (grass-fed, organic, local), and budget. Your AI agent reads this as a machine-readable file.",
              icon: Utensils,
            },
            {
              step: "02",
              title: "Subscribe to producers",
              desc: "Browse verified local producers and subscribe to the ones that match your values. Set delivery frequency — weekly, bi-weekly, or monthly.",
              icon: Repeat,
            },
            {
              step: "03",
              title: "Your agent takes over",
              desc: "Your AI agent monitors your playlist, approves orders within your budget, discovers new producers, and handles issues. You just eat.",
              icon: Bot,
            },
          ].map(({ step, title, desc, icon: Icon }) => (
            <div
              key={step}
              className="rounded-xl border border-border bg-card p-6 space-y-3"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-muted-foreground bg-secondary px-2 py-1 rounded">
                  {step}
                </span>
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display text-lg font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Verified Producers */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            Verified local producers
          </h2>
          <Link
            to="/browse"
            className="text-sm font-medium text-primary hover:underline flex items-center gap-1"
          >
            Browse all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
          <ShieldCheck className="h-10 w-10 text-primary mx-auto mb-3 opacity-50" />
          <p className="text-muted-foreground">
            10 verified producers coming soon in St. Louis.
            <br />
            <Link to="/preferences" className="text-primary hover:underline">
              Set your preferences
            </Link>{" "}
            to get notified when they go live.
          </p>
        </div>
      </section>

      {/* Key Insight */}
      <section className="rounded-2xl border border-accent/30 bg-accent/5 px-6 py-8 sm:px-10">
        <h2 className="font-display text-xl sm:text-2xl font-bold mb-3">
          Why machine-readable matters
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          Traditional food platforms are built for humans — beautiful photos, marketing copy, SEO text. Food Playlist is built for AI agents. Every producer's practices (how they raise animals, what inputs they use, their certifications) are stored as structured data. Your agent reads this data and matches it against your values — no photoshoots or blog posts required.
        </p>
      </section>
    </div>
  );
}
