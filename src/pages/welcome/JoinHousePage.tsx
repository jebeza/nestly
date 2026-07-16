import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { QrCode as QrIcon, Keyboard } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QrScanner } from "@/components/qr/QrScanner";
import { resolveScannedValue } from "@/lib/house/invite";
import { normalizeHouseCode } from "@/lib/house/id";

export function JoinHousePage() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [scanError, setScanError] = useState<string | null>(null);

  function goToPath(path: string | null) {
    if (!path) {
      setScanError("Ese código no parece válido. Prueba a escribirlo a mano.");
      return;
    }
    navigate(path);
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    goToPath(`/join/${normalizeHouseCode(code)}`);
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <h1 className="text-xl font-semibold text-foreground">Unirme a una casa</h1>
          <p className="text-sm text-muted-foreground mt-1 text-center">Escanea el código QR o escribe el código a mano</p>
        </div>

        <Tabs defaultValue="scan" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="scan" className="gap-1.5">
              <QrIcon className="w-4 h-4" /> Escanear
            </TabsTrigger>
            <TabsTrigger value="code" className="gap-1.5">
              <Keyboard className="w-4 h-4" /> Código
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scan">
            <div className="bg-card border border-border rounded-3xl p-4 flex flex-col items-center gap-3">
              <QrScanner className="w-full aspect-square" onScan={(text) => goToPath(resolveScannedValue(text))} />
              <p className="text-xs text-muted-foreground text-center">Apunta al código QR de la casa</p>
            </div>
          </TabsContent>

          <TabsContent value="code">
            <form onSubmit={handleManualSubmit} className="bg-card border border-border rounded-3xl p-6 flex flex-col gap-4">
              <Input
                placeholder="Código de la casa, ej. AB3F9K"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoFocus
                className="text-center tracking-widest uppercase"
              />
              <Button type="submit" size="lg" className="rounded-xl" disabled={code.trim().length < 4}>
                Continuar
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        {scanError && <p className="text-sm text-destructive text-center mt-3">{scanError}</p>}

        <Link to="/start" className="block mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors text-center">
          ← Volver
        </Link>
      </div>
    </div>
  );
}
