import { useEffect } from "react";
import { useParams, Navigate, Outlet, NavLink, Link } from "react-router";
import { Home, ListChecks, ShoppingCart, LayoutGrid, Gift, BarChart3, User, Share2, CalendarDays } from "lucide-react";
import { useHouse, useActiveMember } from "@/lib/house/useHouse";
import { ensureHouseAccess } from "@/lib/house/remote";
import { normalizeHouseCode } from "@/lib/house/id";
import { ChooseProfileScreen } from "./ChooseProfileScreen";

const NAV_ITEMS = (code: string) => [
  { to: `/house/${code}`, end: true, icon: ListChecks, label: "Tareas" },
  { to: `/house/${code}/shopping`, end: false, icon: ShoppingCart, label: "Compra" },
  { to: `/house/${code}/calendar`, end: false, icon: CalendarDays, label: "Calendario" },
  { to: `/house/${code}/zones`, end: false, icon: LayoutGrid, label: "Zonas" },
  { to: `/house/${code}/rewards`, end: false, icon: Gift, label: "Premios" },
  { to: `/house/${code}/stats`, end: false, icon: BarChart3, label: "Datos" },
  { to: `/house/${code}/profile`, end: false, icon: User, label: "Perfil" },
];

// Bottom nav on mobile drops Calendario (it lives behind the header icon
// there instead) so it isn't too cramped with the new Compra item.
const MOBILE_NAV_ITEMS = (code: string) => NAV_ITEMS(code).filter((item) => item.label !== "Calendario");

export function HouseLayout() {
  const { code: rawCode } = useParams<{ code: string }>();
  const code = normalizeHouseCode(rawCode ?? "");
  const house = useHouse(code); // undefined = loading, null = not found, House = found
  const [activeMember] = useActiveMember(code);

  useEffect(() => {
    if (!house) return;
    // Idempotent — safe to call every time this house is opened, and
    // re-establishes access for devices with a stale local "already in
    // this house" record (see ensureHouseAccess's own comment).
    ensureHouseAccess(code).catch((err) => console.error("No se pudo confirmar el acceso a la casa:", err));
  }, [house, code]);

  if (house === undefined) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Cargando…</p>
      </div>
    );
  }

  if (house === null) {
    return <Navigate to="/start" replace />;
  }

  if (!activeMember) {
    return <ChooseProfileScreen code={code} house={house} />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      {/* Sidebar — desktop only, lets the app use the full screen width instead of a centered phone column. */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:flex-shrink-0 md:h-screen md:sticky md:top-0 md:border-r md:border-border">
        <div className="flex items-center gap-2 px-5 h-16 border-b border-border flex-shrink-0">
          <div className="w-8 h-8 bg-primary/15 rounded-xl flex items-center justify-center flex-shrink-0">
            <Home className="w-4 h-4 text-primary" />
          </div>
          <p className="font-semibold text-sm truncate">{house.name}</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS(code).map(({ to, end, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <Link
            to={`/house/${code}/invite`}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <Share2 className="w-4 h-4" />
            Invitar a la casa
          </Link>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 md:min-h-screen">
        {/* Top bar — mobile only. */}
        <div className="md:hidden flex items-center justify-between px-4 h-14 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 bg-primary/15 rounded-xl flex items-center justify-center flex-shrink-0">
              <Home className="w-4 h-4 text-primary" />
            </div>
            <p className="font-semibold text-sm truncate">{house.name}</p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Link
              to={`/house/${code}/calendar`}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              aria-label="Calendario"
            >
              <CalendarDays className="w-4 h-4" />
            </Link>
            <Link
              to={`/house/${code}/invite`}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              aria-label="Invitar"
            >
              <Share2 className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="flex-1 px-4 py-5 md:px-8 md:py-8 overflow-y-auto pb-24 md:pb-8">
          <div className="max-w-5xl mx-auto">
            <Outlet context={{ code, house, activeMember }} />
          </div>
        </div>
      </div>

      {/* Bottom nav — mobile only. */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border px-2 py-2.5 flex items-center justify-around">
        {MOBILE_NAV_ITEMS(code).map(({ to, end, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-2 py-1 rounded-lg transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`
            }
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
