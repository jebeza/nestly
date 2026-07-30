import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { useMembers, useShoppingItems } from "@/lib/house/useHouse";
import { useHouseContext } from "./context";

export function ShoppingListPage() {
  const { code, activeMember } = useHouseContext();
  const { members } = useMembers(code);
  const { items, add, setChecked, remove, clearChecked } = useShoppingItems(code);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const memberById = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  const pending = useMemo(() => items.filter((i) => !i.checked).sort((a, b) => a.createdAt - b.createdAt), [items]);
  const checked = useMemo(() => items.filter((i) => i.checked).sort((a, b) => (b.checkedAt ?? 0) - (a.checkedAt ?? 0)), [items]);

  // Toast when someone else adds something — skip the very first render so
  // opening the list doesn't toast for everything already on it.
  const knownIds = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (knownIds.current) {
      for (const item of items) {
        if (!knownIds.current.has(item.id) && item.addedBy !== activeMember.id) {
          const author = item.addedBy ? memberById.get(item.addedBy) : undefined;
          toast(`${author?.name ?? "Alguien"} añadió: ${item.text}`);
        }
      }
    }
    knownIds.current = new Set(items.map((i) => i.id));
  }, [items, activeMember.id, memberById]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    try {
      await add(text.trim());
      setText("");
    } catch (err) {
      console.error(err);
      toast.error("No se pudo añadir. Inténtalo de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(itemId: string, next: boolean) {
    try {
      await setChecked(itemId, next);
    } catch (err) {
      console.error(err);
      toast.error("No se pudo actualizar. Inténtalo de nuevo.");
    }
  }

  async function handleRemove(itemId: string) {
    try {
      await remove(itemId);
    } catch (err) {
      console.error(err);
      toast.error("No se pudo eliminar. Inténtalo de nuevo.");
    }
  }

  async function handleClearChecked() {
    try {
      await clearChecked();
    } catch (err) {
      console.error(err);
      toast.error("No se pudo vaciar la lista de comprados. Inténtalo de nuevo.");
    }
  }

  function renderItem(item: (typeof items)[number]) {
    const author = item.checked
      ? item.checkedBy
        ? memberById.get(item.checkedBy)
        : undefined
      : item.addedBy
        ? memberById.get(item.addedBy)
        : undefined;

    return (
      <div key={item.id} className="flex items-center gap-3 p-3.5 rounded-2xl bg-card border border-border transition-colors hover:border-foreground/15">
        <button
          onClick={() => handleToggle(item.id, !item.checked)}
          className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-colors ${
            item.checked ? "bg-primary border-primary" : "border-muted-foreground/30"
          }`}
          aria-label="Marcar comprado"
        >
          {item.checked && <Check className="w-3 h-3 text-white" />}
        </button>

        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium truncate transition-colors ${item.checked ? "line-through text-muted-foreground" : "text-foreground"}`}>
            {item.text}
          </p>
          {author && (
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              {item.checked ? "Comprado por" : "Añadido por"} {author.name}
            </p>
          )}
        </div>

        <button
          onClick={() => handleRemove(item.id)}
          className="text-muted-foreground/40 hover:text-destructive transition-colors flex-shrink-0"
          aria-label="Eliminar"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="font-semibold text-foreground mb-0.5">Lista de la compra</p>
        <p className="text-xs text-muted-foreground">
          {pending.length} pendiente{pending.length !== 1 ? "s" : ""}
        </p>
      </div>

      <form onSubmit={handleAdd} className="flex items-center gap-2">
        <Input
          placeholder="Ej. Leche"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1"
        />
        <button
          type="submit"
          disabled={!text.trim() || submitting}
          className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 disabled:opacity-50"
          aria-label="Añadir"
        >
          <Plus className="w-5 h-5" />
        </button>
      </form>

      <div className="lg:grid lg:grid-cols-2 lg:gap-6 lg:items-start space-y-5 lg:space-y-0">
        {pending.length > 0 && <div className="space-y-2">{pending.map(renderItem)}</div>}

        {checked.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Comprado</p>
              <button onClick={handleClearChecked} className="text-xs text-primary font-medium">
                Vaciar
              </button>
            </div>
            <div className="space-y-2">{checked.map(renderItem)}</div>
          </div>
        )}
      </div>

      {items.length === 0 && (
        <p className="text-sm text-muted-foreground py-10 text-center">La lista está vacía. Añade lo primero que haga falta.</p>
      )}
    </div>
  );
}
