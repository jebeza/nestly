import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useZones, useTasks } from "@/lib/house/useHouse";
import { zoneIcon } from "@/lib/house/catalog";
import { ZoneFormSheet } from "./ZoneFormSheet";
import { useHouseContext } from "./context";
import type { Zone } from "@/lib/house/types";

export function ZonesPage() {
  const { code } = useHouseContext();
  const { zones, add, update, remove } = useZones(code);
  const { tasks } = useTasks(code);
  const [formOpen, setFormOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<Zone | undefined>(undefined);
  const [blockedZoneId, setBlockedZoneId] = useState<string | null>(null);

  const taskCountByZone = useMemo(() => {
    const map = new Map<string, number>();
    for (const task of tasks) map.set(task.zoneId, (map.get(task.zoneId) ?? 0) + 1);
    return map;
  }, [tasks]);

  function openAdd() {
    setEditingZone(undefined);
    setFormOpen(true);
  }

  function openEdit(zone: Zone) {
    setEditingZone(zone);
    setFormOpen(true);
  }

  async function handleSubmit(input: Pick<Zone, "name" | "icon" | "color">) {
    try {
      if (editingZone) await update(editingZone.id, input);
      else await add(input);
    } catch (err) {
      console.error(err);
      toast.error("No se pudo guardar la zona. Inténtalo de nuevo.");
    }
  }

  async function handleDelete(zoneId: string) {
    try {
      const ok = await remove(zoneId);
      if (!ok) {
        setBlockedZoneId(zoneId);
        setTimeout(() => setBlockedZoneId((current) => (current === zoneId ? null : current)), 2500);
      }
    } catch (err) {
      console.error(err);
      toast.error("No se pudo eliminar la zona. Inténtalo de nuevo.");
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <div>
          <p className="font-semibold text-foreground">Zonas de la casa</p>
          <p className="text-xs text-muted-foreground">{zones.length} zonas</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-1 text-xs text-primary font-medium">
          <Plus className="w-3.5 h-3.5" /> Añadir
        </button>
      </div>

      <div className="md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-3 space-y-3 md:space-y-0">
        {zones.map((zone) => {
          const Icon = zoneIcon(zone.icon);
          const count = taskCountByZone.get(zone.id) ?? 0;
          return (
            <div key={zone.id} className="flex items-center gap-3 p-3.5 rounded-2xl bg-card border border-border">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${zone.color}33` }}>
                <Icon className="w-5 h-5" style={{ color: zone.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{zone.name}</p>
                <p className="text-xs text-muted-foreground">
                  {count} tarea{count !== 1 ? "s" : ""}
                </p>
                {blockedZoneId === zone.id && (
                  <p className="text-xs text-destructive mt-1">Esta zona tiene tareas — muévelas o elimínalas primero.</p>
                )}
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="text-muted-foreground/60 hover:text-foreground transition-colors flex-shrink-0" aria-label="Más opciones">
                    <Pencil className="w-4 h-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => openEdit(zone)}>
                    <Pencil className="w-3.5 h-3.5" /> Editar
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleDelete(zone.id)} variant="destructive">
                    <Trash2 className="w-3.5 h-3.5" /> Eliminar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        })}
      </div>

      {zones.length === 0 && <p className="text-sm text-muted-foreground py-10 text-center">Todavía no hay zonas. Añade la primera.</p>}

      <ZoneFormSheet open={formOpen} onOpenChange={setFormOpen} zone={editingZone} onSubmit={handleSubmit} />
    </div>
  );
}
