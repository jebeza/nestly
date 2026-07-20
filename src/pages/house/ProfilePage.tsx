import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { ChevronRight, Gift, LogOut, Repeat, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { MemberAvatar } from "@/components/house/MemberAvatar";
import { useCompletions, useMembers, useRedemptions, useActiveMember } from "@/lib/house/useHouse";
import { levelForPoints, memberPoints, memberStreak } from "@/lib/house/stats";
import { forgetHouse } from "@/lib/house/localDevice";
import { getPushSubscription, isPushSupported, subscribeToPush, unsubscribeFromPush } from "@/lib/push/subscribe";
import { useHouseContext } from "./context";

export function ProfilePage() {
  const { code, house, activeMember } = useHouseContext();
  const { members } = useMembers(code);
  const [, , exitProfile] = useActiveMember(code);
  const completions = useCompletions(code);
  const redemptions = useRedemptions(code);
  const navigate = useNavigate();
  const [remindersOn, setRemindersOn] = useState(false);
  const [remindersBusy, setRemindersBusy] = useState(false);

  useEffect(() => {
    getPushSubscription().then((sub) => setRemindersOn(!!sub));
  }, []);

  async function handleRemindersToggle(next: boolean) {
    setRemindersBusy(true);
    try {
      if (next) {
        await subscribeToPush(code, activeMember.id);
        setRemindersOn(true);
        toast.success("Te avisaremos cada mañana de las tareas que tengas pendientes.");
      } else {
        await unsubscribeFromPush();
        setRemindersOn(false);
      }
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "No se pudo cambiar los avisos.");
    } finally {
      setRemindersBusy(false);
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
            <span className="block text-xs text-muted-foreground mt-0.5">
              {isPushSupported() ? "Un aviso cada mañana con lo que tengas para hoy" : "Tu navegador no soporta notificaciones"}
            </span>
          </span>
          <Switch
            checked={remindersOn}
            onCheckedChange={handleRemindersToggle}
            disabled={remindersBusy || !isPushSupported()}
          />
        </div>
      </div>

      <button
        onClick={handleLeaveHouse}
        className="w-full flex items-center justify-center gap-2 px-5 py-4 text-sm bg-card border border-border rounded-2xl text-destructive hover:bg-secondary transition-colors"
      >
        <LogOut className="w-4 h-4" />
        Salir de "{house.name}"
      </button>
    </div>
  );
}
