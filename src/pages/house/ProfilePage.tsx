import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { ChevronRight, Gift, LogOut, Moon, Repeat, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MemberAvatar } from "@/components/house/MemberAvatar";
import { useCompletions, useMembers, useRedemptions, useActiveMember } from "@/lib/house/useHouse";
import { levelForPoints, memberPoints, memberStreak } from "@/lib/house/stats";
import { forgetHouse } from "@/lib/house/localDevice";
import { deleteHouse } from "@/lib/house/remote";
import { getTheme, setTheme } from "@/lib/theme";
import { useHouseContext } from "./context";

export function ProfilePage() {
  const { code, house, activeMember } = useHouseContext();
  const { members, remove: removeMember } = useMembers(code);
  const [, , exitProfile] = useActiveMember(code);
  const completions = useCompletions(code);
  const redemptions = useRedemptions(code);
  const navigate = useNavigate();
  const [remindersOn, setRemindersOn] = useState(false);
  const [darkMode, setDarkMode] = useState(() => getTheme() === "dark");
  const [deletingHouse, setDeletingHouse] = useState(false);

  function handleThemeToggle(next: boolean) {
    setTheme(next ? "dark" : "light");
    setDarkMode(next);
  }

  async function handleRemoveMember(memberId: string, name: string) {
    if (!window.confirm(`¿Quitar a ${name} de la casa? Se perderá su historial de premios canjeados.`)) return;
    try {
      await removeMember(memberId);
    } catch (err) {
      console.error(err);
      toast.error("No se pudo quitar a ese miembro. Inténtalo de nuevo.");
    }
  }

  async function handleDeleteHouse() {
    if (!window.confirm(`¿Eliminar "${house.name}" para siempre? Se borrarán sus tareas, zonas, premios e historial para todo el mundo. No se puede deshacer.`)) {
      return;
    }
    setDeletingHouse(true);
    try {
      await deleteHouse(code);
      forgetHouse(code);
      navigate("/start", { replace: true });
    } catch (err) {
      console.error(err);
      toast.error("No se pudo eliminar la casa. Inténtalo de nuevo.");
      setDeletingHouse(false);
    }
  }

  const { available } = useMemo(
    () => memberPoints(completions, redemptions, activeMember.id),
    [completions, redemptions, activeMember.id],
  );
  const { level, progress, threshold } = levelForPoints(available);
  const streak = useMemo(() => memberStreak(completions, activeMember.id), [completions, activeMember.id]);
  const activeIndex = Math.max(0, members.findIndex((m) => m.id === activeMember.id));

  function handleLeaveHouse() {
    forgetHouse(code);
    navigate("/start", { replace: true });
  }

  const items = [
    {
      icon: Gift,
      label: `${available} pts disponibles`,
      sub: "Cambia tus puntos por recompensas",
      onClick: () => navigate(`/house/${code}/rewards`),
    },
    {
      icon: Repeat,
      label: "Cambiar de perfil",
      sub: `${members.length} miembro${members.length !== 1 ? "s" : ""} en esta casa`,
      onClick: exitProfile,
    },
    {
      icon: UserPlus,
      label: "Invitar a la casa",
      sub: `Código ${code}`,
      onClick: () => navigate(`/house/${code}/invite`),
    },
  ];

  return (
    <div>
      <p className="font-semibold text-foreground mb-1">Tu perfil</p>
      <p className="text-sm text-muted-foreground mb-4">Así estás tú en {house.name}.</p>

      <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4 mb-4">
        <MemberAvatar member={activeMember} index={activeIndex} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-foreground truncate">{activeMember.name}</p>
            <span className="text-[10px] font-medium bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full flex-shrink-0">
              Nivel {level}
            </span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden mt-2">
            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(progress / threshold) * 100}%` }} />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {progress} / {threshold} pts para el siguiente nivel{streak.current > 0 ? ` · 🔥 ${streak.current}` : ""}
          </p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden mb-4">
        {items.map((item, i) => (
          <button
            key={item.label}
            onClick={item.onClick}
            className={`w-full flex items-center gap-3 px-5 py-4 text-sm hover:bg-secondary transition-colors text-left ${
              i < items.length - 1 ? "border-b border-border" : ""
            }`}
          >
            <item.icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="flex-1 min-w-0">
              <span className="block text-foreground truncate">{item.label}</span>
              <span className="block text-xs text-muted-foreground mt-0.5 truncate">{item.sub}</span>
            </span>
            <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          </button>
        ))}
        <div className="flex items-center gap-3 px-5 py-4 border-t border-border">
          <span className="flex-1 min-w-0">
            <span className="block text-sm text-foreground">Avisos de tareas pendientes</span>
            <span className="block text-xs text-muted-foreground mt-0.5">Un aviso al día (próximamente)</span>
          </span>
          <Switch checked={remindersOn} onCheckedChange={setRemindersOn} />
        </div>
        <div className="flex items-center gap-3 px-5 py-4 border-t border-border">
          <Moon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <span className="flex-1 min-w-0">
            <span className="block text-sm text-foreground">Tema oscuro</span>
          </span>
          <Switch checked={darkMode} onCheckedChange={handleThemeToggle} />
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden mb-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-5 pt-4 pb-2">Miembros de la casa</p>
        {members.map((member, i) => (
          <div key={member.id} className="flex items-center gap-3 px-5 py-3 border-t border-border first:border-t-0">
            <MemberAvatar member={member} index={i} size="sm" />
            <span className="flex-1 min-w-0 text-sm text-foreground truncate">
              {member.name}
              {member.id === activeMember.id && <span className="text-muted-foreground"> (tú)</span>}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="text-muted-foreground/60 hover:text-foreground transition-colors flex-shrink-0" aria-label="Más opciones">
                  <Trash2 className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleRemoveMember(member.id, member.name)} variant="destructive">
                  <Trash2 className="w-3.5 h-3.5" /> Quitar de la casa
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </div>

      <button
        onClick={handleLeaveHouse}
        className="w-full flex items-center justify-center gap-2 px-5 py-4 text-sm bg-card border border-border rounded-2xl text-destructive hover:bg-secondary transition-colors mb-3"
      >
        <LogOut className="w-4 h-4" />
        Salir de "{house.name}"
      </button>

      <button
        onClick={handleDeleteHouse}
        disabled={deletingHouse}
        className="w-full flex items-center justify-center gap-2 px-5 py-4 text-sm bg-destructive/10 border border-destructive/20 rounded-2xl text-destructive hover:bg-destructive/15 transition-colors disabled:opacity-60"
      >
        <Trash2 className="w-4 h-4" />
        {deletingHouse ? "Eliminando…" : `Eliminar "${house.name}" para siempre`}
      </button>
    </div>
  );
}
