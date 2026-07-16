import QRCode from "react-qr-code";
import { cn } from "@/lib/utils";

export function QrCodeCard({ value, size = 176, className }: { value: string; size?: number; className?: string }) {
  return (
    <div className={cn("inline-flex bg-white p-3 rounded-2xl shadow-md border border-border", className)}>
      <QRCode value={value} size={size} className="h-auto max-w-full" />
    </div>
  );
}
