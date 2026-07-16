import { Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { QrCodeCard } from "@/components/qr/QrCodeCard";
import { buildInviteLink } from "@/lib/house/invite";
import { useHouseContext } from "./context";

export function InvitePage() {
  const { code, house } = useHouseContext();
  const link = buildInviteLink(code, house.name);

  async function handleCopy() {
    await navigator.clipboard.writeText(link);
    toast.success("Enlace copiado");
  }

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: house.name, text: `Únete a "${house.name}" en Nestly`, url: link });
      } catch {
        // User cancelled the share sheet — nothing to do.
      }
    } else {
      await handleCopy();
    }
  }

  return (
    <div className="flex flex-col items-center text-center gap-6 pt-2">
      <div>
        <p className="font-semibold text-foreground">Invita a tu casa</p>
        <p className="text-sm text-muted-foreground mt-1">Que escaneen el código o abran el enlace, sin registrarse</p>
      </div>

      <QrCodeCard value={link} size={200} />

      <div className="w-full bg-card border border-border rounded-2xl px-4 py-3">
        <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Código de la casa</p>
        <p className="text-2xl font-semibold tracking-[0.3em] text-foreground">{code}</p>
      </div>

      <div className="w-full flex flex-col gap-2">
        <Button onClick={handleShare} size="lg" className="rounded-xl gap-2">
          <Share2 className="w-4 h-4" /> Compartir enlace
        </Button>
        <Button onClick={handleCopy} variant="outline" size="lg" className="rounded-xl gap-2">
          <Copy className="w-4 h-4" /> Copiar enlace
        </Button>
      </div>
    </div>
  );
}
