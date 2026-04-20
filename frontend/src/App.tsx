import { useState, useEffect } from "react";
import { Routes, Route, NavLink, Navigate } from "react-router-dom";
import {
  Store,
  ShoppingBag,
  ListOrdered,
  ClipboardList,
  Settings,
  Utensils,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import HomePage from "@/pages/HomePage";
import BrowsePage from "@/pages/BrowsePage";
import ProducerPage from "@/pages/ProducerPage";
import SubscriptionsPage from "@/pages/SubscriptionsPage";
import PlaylistPage from "@/pages/PlaylistPage";
import OrdersPage from "@/pages/OrdersPage";
import PreferencesPage from "@/pages/PreferencesPage";
import AgentFeedPage from "@/pages/AgentFeedPage";
import { setAuthToken } from "@/lib/api";

const NAV_ITEMS = [
  { path: "/", label: "Home", icon: Utensils },
  { path: "/browse", label: "Browse", icon: Store },
  { path: "/subscriptions", label: "My Subscriptions", icon: ListOrdered },
  { path: "/playlist", label: "Playlist", icon: ShoppingBag },
  { path: "/orders", label: "Orders", icon: ClipboardList },
  { path: "/preferences", label: "Preferences", icon: Settings },
  { path: "/agent", label: "Agent Feed", icon: ShieldCheck },
];

export default function App() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Restore token from localStorage on mount
    const stored = localStorage.getItem("fp_auth_token");
    if (stored) {
      setToken(stored);
      setAuthToken(stored);
    }
  }, []);

  const handleLogin = (newToken: string) => {
    setToken(newToken);
    setAuthToken(newToken);
    localStorage.setItem("fp_auth_token", newToken);
  };

  const handleLogout = () => {
    setToken(null);
    setAuthToken(null);
    localStorage.removeItem("fp_auth_token");
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <NavLink
            to="/"
            className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-primary"
          >
            <Utensils className="h-6 w-6" />
            Food Playlist
          </NavLink>

          <nav className="hidden items-center gap-1 sm:flex">
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/"}
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )
                }
              >
                <Icon className="h-4 w-4" />
                <span className="hidden lg:inline">{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {token ? (
              <button
                onClick={handleLogout}
                className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                Sign Out
              </button>
            ) : (
              <NavLink
                to="/preferences"
                className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Sign In
              </NavLink>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-6 sm:py-10">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/browse" element={<BrowsePage />} />
          <Route path="/producer/:slug" element={<ProducerPage />} />
          <Route path="/subscriptions" element={<SubscriptionsPage />} />
          <Route path="/playlist" element={<PlaylistPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/preferences" element={<PreferencesPage onLogin={handleLogin} />} />
          <Route path="/agent" element={<AgentFeedPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 py-4">
          <span className="text-sm text-muted-foreground">
            Food Playlist — AI-curated local food subscriptions
          </span>
          <span className="text-xs text-muted-foreground">
            Conscious-Repository
          </span>
        </div>
      </footer>
    </div>
  );
}
