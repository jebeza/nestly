import { Check, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MemberAvatar } from "./MemberAvatar";
import { dueLabel, frequencyLabel } from "@/lib/house/recurrence";
import type { Member, Task, Zone } from "@/lib/house/types";

export function TaskCard({
  task,
  zone,
  assignee,
  assigneeIndex,
  canComplete = true,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: Task;
  zone?: Zone;
  assignee?: Member;
  assigneeIndex: number;
  /** False when this task is assigned to someone other than the active profile — the checkbox is disabled rather than letting anyone claim someone else's task. */
  canComplete?: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  // Recurring tasks have no persistent "checked" state — completing one just
  // advances it to its next occurrence and it moves between sections. Only
  // "once" tasks track a real done flag.
  const checked = task.frequency === "once" && !!task.done;
  const freq = frequencyLabel(task.frequency, task.intervalDays);
  const due = task.frequency !== "once" ? dueLabel(task.dueDate) : null;

  return (
    <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-card border border-border transition-colors hover:border-foreground/15">
      <button
        onClick={onToggle}
        disabled={!canComplete}
        title={canComplete ? undefined : `Solo puede marcarla ${assignee?.name ?? "quien le toca"}`}
        className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-colors ${
          checked ? "bg-primary border-primary" : "border-muted-foreground/30"
        } ${!canComplete ? "opacity-40 cursor-not-allowed" : ""}`}
        aria-label="Marcar tarea"
      >
        {checked && <Check className="w-3 h-3 text-white" />}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate transition-colors ${checked ? "line-through text-muted-foreground" : "text-foreground"}`}>
          {task.text}
        </p>
        {(zone || freq || due) && (
          <p className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground truncate">
            {zone && (
              <>
                <span className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: zone.color }} />
                <span className="truncate">{zone.name}</span>
              </>
            )}
            {freq && (
              <>
                {zone && <span className="flex-shrink-0">·</span>}
                <span className="truncate">{freq}</span>
              </>
            )}
            {due && (
              <>
                {(zone || freq) && <span className="flex-shrink-0">·</span>}
                <span className="text-accent font-medium flex-shrink-0">{due}</span>
              </>
            )}
          </p>
        )}
      </div>

      {assignee && <MemberAvatar member={assignee} index={assigneeIndex} size="xs" />}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="text-muted-foreground/40 hover:text-foreground transition-colors flex-shrink-0" aria-label="Más opciones">
            <MoreVertical className="w-4 h-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onEdit}>
            <Pencil className="w-3.5 h-3.5" /> Editar
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onDelete} variant="destructive">
            <Trash2 className="w-3.5 h-3.5" /> Eliminar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
