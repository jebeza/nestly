import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useCompletions, useRedemptions, useRewards } from "@/lib/house/useHouse";
import { memberPoints } from "@/lib/house/stats";
import { RewardFormSheet } from "./RewardFormSheet";
import { useHouseContext } from "./context";

export function RewardsPage() {
  const { code, activeMember } = useHouseContext();
  const { rewards, add, remove, redeem } = useRewards(code);
  const redemptions = useRedemptions(code);
  const completions = useCompletions(code);
  const [formOpen, setFormOpen] = useState(false);

  const { earned, spent, available } = useMemo(
    () => memberPoints(completions, redemptions, activeMember.id),
    [completions, redemptions, activeMember.id],
  );

  const recentRedemptions = useMemo(() => [...redemptions].sort((a, b) => b.redeemedAt - a.redeemedAt).slice(0, 10), [redemptions]);

  async function handleRedeem(rewardId: string, cost: number) {
    if (available < cost) {
      toast.error("No tienes puntos suficientes todavía");
      return;
    }
    const redemption = await redeem(rewardId);
    if (redemption) toast.success(`Has canjeado "${redemption.rewardTitle}"`);
    else toast.error("No se pudo canjear. Inténtalo de nuevo.");
  }

  async function handleAddReward(input: Parameters<typeof add>[0]) {
    try {
      await add(input);
    } catch (err) {
      console.error(err);
      toast.error("No se pudo añadir la recompensa. Inténtalo de nuevo.");
    }
  }

  async function handleDeleteReward(rewardId: string) {
    try {
      await remove(rewardId);
    } catch (err) {
      console.error(err);
      toast.error("No se pudo eliminar la recompensa. Inténtalo de nuevo.");
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="font-semibold text-foreground">Premios</p>
        <p className="text-xs text-muted-foreground">Cambia tus puntos por algo que de verdad te apetezca.</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-4">
        <p className="text-xs text-muted-foreground uppercase tracking-widest">Puntos disponibles</p>
        <p className="text-4xl font-semibold text-primary mt-1">{available}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {earned} ganados en total · {spent} ya canjeados
        </p>
      </div>

      <div className="lg:grid lg:grid-cols-2 lg:gap-6 lg:items-start space-y-5 lg:space-y-0">
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Recompensas</p>
            <button onClick={() => setFormOpen(true)} className="flex items-center gap-1 text-xs text-primary font-medium">
              <Plus className="w-3.5 h-3.5" /> Nueva
            </button>
          </div>

          {rewards.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Todavía no hay recompensas. Añade la primera.</p>
          ) : (
            <div className="space-y-2">
              {rewards.map((reward) => (
                <div key={reward.id} className="flex items-center gap-3 p-3.5 rounded-2xl bg-card border border-border">
                  <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-lg flex-shrink-0">{reward.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{reward.title}</p>
                    <p className="text-xs text-muted-foreground">{reward.cost} pts</p>
                  </div>
                  <Button size="sm" onClick={() => handleRedeem(reward.id, reward.cost)} disabled={available < reward.cost}>
                    Canjear
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="text-muted-foreground/60 hover:text-foreground transition-colors flex-shrink-0" aria-label="Más opciones">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleDeleteReward(reward.id)} variant="destructive">
                        <Trash2 className="w-3.5 h-3.5" /> Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          )}
        </div>

        {recentRedemptions.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">Canjeado recientemente</p>
            <div className="space-y-2">
              {recentRedemptions.map((r) => (
                <div key={r.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border">
                  <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-sm flex-shrink-0">{r.rewardIcon}</div>
                  <p className="text-sm text-foreground flex-1 min-w-0 truncate">
                    <span className="font-medium">{r.memberName}</span> canjeó {r.rewardTitle}
                  </p>
                  <span className="text-xs text-muted-foreground flex-shrink-0">-{r.cost} pts</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <RewardFormSheet open={formOpen} onOpenChange={setFormOpen} onSubmit={handleAddReward} />
    </div>
  );
}
