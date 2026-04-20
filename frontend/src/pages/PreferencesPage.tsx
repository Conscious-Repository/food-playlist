import { useState } from "react";
import { Settings, Bot, KeyRound, Mail } from "lucide-react";
import { api } from "@/lib/api";
import type { ConsumerProfile } from "@/types";

const DIETARY_OPTIONS = [
  "no pork", "no beef", "no dairy", "no eggs",
  "gluten-free", "nut-free", "dairy-free", "vegetarian", "vegan",
];

const VALUE_OPTIONS = [
  "grass-fed", "pasture-raised", "organic", "non-gmo",
  "no synthetic inputs", "local", "humanely raised", "fair trade",
];

interface Props {
  onLogin: (token: string) => void;
}

export default function PreferencesPage({ onLogin }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"consumer" | "producer">("consumer");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Consumer preferences
  const [dietary, setDietary] = useState<string[]>([]);
  const [values, setValues] = useState<string[]>([]);
  const [agentAuthorized, setAgentAuthorized] = useState(false);
  const [agentSpendingLimit, setAgentSpendingLimit] = useState("50");

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = mode === "register"
        ? await api.register({ email, password, name, role })
        : await api.login({ email, password });
      onLogin(result.token);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const toggleOption = (arr: string[], setArr: (v: string[]) => void, item: string) => {
    setArr(arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold mb-1">Account & Preferences</h1>
        <p className="text-muted-foreground">Sign in or set up your account and preferences.</p>
      </div>

      {/* Auth Form */}
      <section className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="flex gap-1 rounded-lg bg-muted p-1">
          {(["login", "register"] as const).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(null); }}
              className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
                mode === m ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"
              }`}
            >
              {m === "login" ? "Sign In" : "Create Account"}
            </button>
          ))}
        </div>

        <form onSubmit={handleAuth} className="space-y-3">
          {mode === "register" && (
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                placeholder="Your name"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              placeholder="••••••••"
            />
          </div>
          {mode === "register" && (
            <div>
              <label className="block text-sm font-medium mb-1">I am a...</label>
              <div className="flex gap-3">
                {(["consumer", "producer"] as const).map((r) => (
                  <label key={r} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="role"
                      checked={role === r}
                      onChange={() => setRole(r)}
                      className="accent-primary"
                    />
                    <span className="text-sm capitalize">{r}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </section>

      {/* Consumer Preferences */}
      <section className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          <h2 className="font-display text-lg font-semibold">Consumer Preferences</h2>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Dietary Restrictions</label>
          <div className="flex flex-wrap gap-2">
            {DIETARY_OPTIONS.map((opt) => (
              <button
                key={opt}
                onClick={() => toggleOption(dietary, setDietary, opt)}
                className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                  dietary.includes(opt)
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:border-foreground/30"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Value Priorities</label>
          <div className="flex flex-wrap gap-2">
            {VALUE_OPTIONS.map((opt) => (
              <button
                key={opt}
                onClick={() => toggleOption(values, setValues, opt)}
                className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                  values.includes(opt)
                    ? "bg-accent text-accent-foreground border-accent"
                    : "border-border text-muted-foreground hover:border-foreground/30"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Agent Authorization */}
        <div className="rounded-lg border border-border bg-muted/50 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <h3 className="font-medium text-sm">AI Agent Authorization</h3>
          </div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={agentAuthorized}
              onChange={(e) => setAgentAuthorized(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-primary"
            />
            <div>
              <p className="text-sm font-medium">Let my AI agent approve orders automatically</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                If enabled, your agent can place orders up to a spending limit without asking for approval each time.
              </p>
            </div>
          </label>
          {agentAuthorized && (
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground whitespace-nowrap">
                Spending limit per order:
              </label>
              <div className="flex items-center gap-1">
                <span className="text-sm">$</span>
                <input
                  type="number"
                  value={agentSpendingLimit}
                  onChange={(e) => setAgentSpendingLimit(e.target.value)}
                  className="w-20 rounded border border-input bg-background px-2 py-1 text-sm"
                  min="0"
                  step="10"
                />
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => {
            api.updatePreferences({
              dietary_restrictions: dietary,
              value_priorities: values,
              agent_authorized: agentAuthorized,
              agent_spending_limit_cents: agentAuthorized ? parseFloat(agentSpendingLimit) * 100 : undefined,
            } as Partial<ConsumerProfile>);
          }}
          className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Save Preferences
        </button>
      </section>

      {/* Agent Token */}
      <section className="rounded-xl border border-border bg-card p-6 space-y-3">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-primary" />
          <h2 className="font-display text-lg font-semibold">Agent Token</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Your agent token lets your AI agent access your preference file and manage orders on your behalf. Keep this token secure.
        </p>
        <div className="flex gap-2">
          <code className="flex-1 rounded border border-input bg-muted px-3 py-2 text-xs font-mono break-all">
            {localStorage.getItem("fp_auth_token") || "Not signed in"}
          </code>
        </div>
        <p className="text-xs text-muted-foreground">
          Your agent reads this file: <code className="bg-muted px-1 rounded">/api/agents/producers</code>
          <br />
          Your agent submits orders here: <code className="bg-muted px-1 rounded">POST /api/agents/orders</code>
        </p>
      </section>
    </div>
  );
}
