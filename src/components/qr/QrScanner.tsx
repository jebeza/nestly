import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { cn } from "@/lib/utils";

export function QrScanner({ onScan, className }: { onScan: (text: string) => void; className?: string }) {
  const [containerId] = useState(() => `qr-scanner-${Math.random().toString(36).slice(2)}`);
  const [error, setError] = useState<string | null>(null);
  const hasScannedRef = useRef(false);
  const onScanRef = useRef(onScan);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    hasScannedRef.current = false;
    const scanner = new Html5Qrcode(containerId, { verbose: false });

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (hasScannedRef.current) return;
          hasScannedRef.current = true;
          onScanRef.current(decodedText);
        },
        undefined,
      )
      .catch(() => {
        setError("No se pudo acceder a la cámara. Revisa los permisos del navegador o introduce el código a mano.");
      });

    return () => {
      scanner
        .stop()
        .then(() => scanner.clear())
        .catch(() => {});
    };
  }, [containerId]);

  if (error) {
    return <p className="text-sm text-destructive text-center px-4">{error}</p>;
  }

  return <div id={containerId} className={cn("overflow-hidden rounded-xl [&_video]:rounded-xl", className)} />;
}
