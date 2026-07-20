import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router";
import { Home } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getHouse, joinHouse } from "@/lib/house/remote";
import { getActiveMemberId, rememberHouse, setActiveMemberId } from "@/lib/house/localDevice";
import { normalizeHouseCode } from "@/lib/house/id";

export function JoinByLinkPage() {
  const { code: rawCode } = useParams<{ code: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const code = normalizeHouseCode(rawCode ?? "");
  const houseNameHint = searchParams.get("name")?.trim() || "Esta casa";
  const [memberName, setMemberName] = useState("");
  const [houseName, setHouseName] = useState(houseNameHint);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!code) return;
    if (getActiveMemberId(code)) {
      navigate(`/house/${code}`, { replace: true });
      return;
    }
    getHouse(code).then((house) => {
      if (house) setHouseName(house.name);
    });
    // Only relevant on first mount for this code.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  if (!code) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-12 text-center">
        <p className="text-foreground font-medium">Enlace de invitación no válido</p>
        <Link to="/start" className="text-sm text-primary mt-2">
          Volver al inicio
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!memberName.trim() || submitting) return;
    setSubmitting(true);
    try {
      const { house, member } = await joinHouse(code, houseName, memberName.trim());
      rememberHouse(house.id);
      setActiveMemberId(house.id, member.id);
      navigate(`/house/${code}`, { replace: true });
    } catch {
      toast.error("No se pudo entrar en la casa. Comprueba tu conexión e inténtalo de nuevo.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
            <Home className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-xl font-semibold text-foreground text-center">Unirte a "{houseName}"</h1>
          <p className="text-sm text-muted-foreground mt-1 text-center">Código {code}</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-3xl p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="member-name">Tu nombre</Label>
            <Input
              id="member-name"
              placeholder="Carlos"
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              autoFocus
            />
          </div>
          <Button type="submit" size="lg" className="rounded-xl" disabled={!memberName.trim() || submitting}>
            {submitting ? "Entrando…" : "Unirme"}
          </Button>
        </form>

        <Link to="/start" className="block mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors text-center">
          ← Volver
        </Link>
      </div>
    </div>
  );
}
