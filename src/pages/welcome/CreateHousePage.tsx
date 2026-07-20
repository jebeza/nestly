import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { Home } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createHouse } from "@/lib/house/remote";
import { rememberHouse, setActiveMemberId } from "@/lib/house/localDevice";

export function CreateHousePage() {
  const navigate = useNavigate();
  const [houseName, setHouseName] = useState("");
  const [hostName, setHostName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = houseName.trim().length > 0 && hostName.trim().length > 0 && !submitting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const { house, member } = await createHouse(houseName.trim(), hostName.trim());
      rememberHouse(house.id);
      setActiveMemberId(house.id, member.id);
      navigate(`/house/${house.id}/invite`, { replace: true });
    } catch {
      toast.error("No se pudo crear la casa. Comprueba tu conexión e inténtalo de nuevo.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
            <Home className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">Crea tu casa</h1>
          <p className="text-sm text-muted-foreground mt-1 text-center">Le pondremos un código para que el resto se una</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-3xl p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="house-name">Nombre de la casa</Label>
            <Input
              id="house-name"
              placeholder="Casa de Ana y Carlos"
              value={houseName}
              onChange={(e) => setHouseName(e.target.value)}
              autoFocus
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="host-name">Tu nombre</Label>
            <Input id="host-name" placeholder="Ana" value={hostName} onChange={(e) => setHostName(e.target.value)} />
          </div>
          <Button type="submit" size="lg" className="mt-1 rounded-xl" disabled={!canSubmit}>
            {submitting ? "Creando…" : "Crear casa"}
          </Button>
        </form>

        <Link to="/start" className="block mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors text-center">
          ← Volver
        </Link>
      </div>
    </div>
  );
}
