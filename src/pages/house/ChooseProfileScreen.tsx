import { useState } from "react";
import { Link } from "react-router";
import { Home, User } from "lucide-react";
import { useMembers, useActiveMember } from "@/lib/house/useHouse";
import { colorForIndex, MEMBER_COLORS } from "@/lib/house/catalog";
import type { House } from "@/lib/house/types";

export function ChooseProfileScreen({ code, house }: { code: string; house: House }) {
  const { members, loading, add } = useMembers(code);
  const [, switchTo] = useActiveMember(code);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const showAddForm = adding || (!loading && members.length === 0);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    const member = await add(name.trim());
    if (member) switchTo(member.id);
    else setSubmitting(false);
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-primary/15 rounded-2xl flex items-center justify-center mb-4">
            <Home className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-xl font-semibold text-foreground text-center">{house.name}</h1>
          <p className="text-sm text-muted-foreground mt-1 text-center">¿Quién eres en este dispositivo?</p>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground text-center py-6">Cargando…</p>
        ) : (
          <>
            {members.length > 0 && (
              <div className="flex flex-col gap-2 mb-4">
                {members.map((member, i) => (
                  <button
                    key={member.id}
                    onClick={() => switchTo(member.id)}
                    className="w-full flex items-center gap-3 bg-card border border-border px-4 py-3 rounded-2xl hover:bg-secondary transition-colors text-left"
                  >
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
                      style={{ backgroundColor: colorForIndex(i, MEMBER_COLORS) }}
                    >
                      {member.name.slice(0, 2).toUpperCase()}
                    </div>
                    <span className="font-medium text-sm text-foreground">{member.name}</span>
                  </button>
                ))}
              </div>
            )}

            {showAddForm ? (
              <form onSubmit={handleAdd} className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <input
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre"
                    className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!name.trim() || submitting}
                  className="w-full bg-primary text-primary-foreground text-sm font-medium py-2.5 rounded-xl disabled:opacity-50"
                >
                  {submitting ? "Un momento…" : "Empezar"}
                </button>
              </form>
            ) : (
              <button onClick={() => setAdding(true)} className="w-full text-sm text-primary font-medium py-2.5 text-center">
                + Soy nuevo/a
              </button>
            )}
          </>
        )}

        <Link to="/start" className="block mt-6 text-sm text-muted-foreground hover:text-foreground transition-colors text-center">
          ← Volver
        </Link>
      </div>
    </div>
  );
}
