import { useMemo } from "react";
import { Flame } from "lucide-react";
import { useCompletions, useMembers, useZones } from "@/lib/house/useHouse";
import { completionsByZone, houseStreak, last14DaysActivity, pointsByMember } from "@/lib/house/stats";
import { zoneIcon, colorForIndex, MEMBER_COLORS } from "@/lib/house/catalog";
import { useHouseContext } from "./context";

export function DataPage() {
  const { code } = useHouseContext();
  const completions = useCompletions(code);
  const { zones } = useZones(code);
  const { members } = useMembers(code);

  const totalPoints = useMemo(() => completions.reduce((sum, c) => sum + c.points, 0), [completions]);
  const streak = useMemo(() => houseStreak(completions), [completions]);
  const last14 = useMemo(() => last14DaysActivity(completions), [completions]);
  const byZone = useMemo(() => completionsByZone(completions, zones), [completions, zones]);
  const byMember = useMemo(() => pointsByMember(completions, members), [completions, members]);

  const maxDayCount = Math.max(1, ...last14.map((d) => d.count));
  const maxZoneCount = Math.max(1, ...byZone.map((z) => z.count));
  const maxMemberPoints = Math.max(1, ...byMember.map((m) => m.points));

  return (
    <div className="space-y-5">
      <div>
        <p className="font-semibold text-foreground">Estadísticas</p>
        <p className="text-xs text-muted-foreground">El progreso de toda la casa, de un vistazo.</p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="bg-card border border-border rounded-2xl p-3 text-center">
          <p className="text-2xl font-semibold text-foreground">{completions.length}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Completadas</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-3 text-center">
          <p className="text-2xl font-semibold text-foreground">{totalPoints}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Puntos totales</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-3 text-center">
          <p className="text-2xl font-semibold text-foreground flex items-center justify-center gap-1">
            <Flame className="w-4 h-4 text-accent" /> {streak.best}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Mejor racha</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">Últimos 14 días</p>
        <div className="flex items-end justify-between gap-1 h-24">
          {last14.map((day) => (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5">
              <div
                className="w-full rounded-t-sm bg-primary/70 transition-all"
                style={{ height: `${Math.max(4, (day.count / maxDayCount) * 100)}%` }}
              />
              <span className="text-[9px] text-muted-foreground">{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-2 lg:gap-4 space-y-5 lg:space-y-0">
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Tareas por zona</p>
          <div className="space-y-2.5">
            {byZone.map(({ zone, count }) => {
              const Icon = zoneIcon(zone.icon);
              return (
                <div key={zone.id} className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color: zone.color }} />
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${(count / maxZoneCount) * 100}%`, backgroundColor: zone.color }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-5 text-right flex-shrink-0">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {byMember.length > 0 && (
          <div className="bg-card border border-border rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Puntos por miembro</p>
            <div className="space-y-2.5">
              {byMember.map(({ member, points }, i) => (
                <div key={member.id} className="flex items-center gap-2">
                  <span className="text-xs text-foreground w-16 truncate flex-shrink-0">{member.name}</span>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${(points / maxMemberPoints) * 100}%`, backgroundColor: colorForIndex(i, MEMBER_COLORS) }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-12 text-right flex-shrink-0">{points} pts</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
