import { Link } from "react-router";
import { CheckSquare, QrCode, Home, ArrowRight, ChevronRight } from "lucide-react";
import { useHouses } from "@/lib/house/useHouse";

export function WelcomePage() {
  const { houses } = useHouses();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-primary/6" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-accent/8" />
      </div>

      <div className="w-full max-w-sm relative">
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-primary rounded-3xl flex items-center justify-center shadow-lg shadow-primary/20 mb-4">
            <CheckSquare className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Nestly</h1>
          <p className="text-sm text-muted-foreground mt-1">La casa organizada, entre todos</p>
        </div>

        {houses.length > 0 && (
          <div className="mb-6">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-2 px-1">Tus casas</p>
            <div className="flex flex-col gap-2">
              {houses.map((house) => (
                <Link
                  key={house.id}
                  to={`/house/${house.id}`}
                  className="w-full flex items-center gap-3 bg-card border border-border px-4 py-3 rounded-2xl hover:bg-secondary transition-colors"
                >
                  <div className="w-9 h-9 bg-secondary rounded-xl flex items-center justify-center flex-shrink-0">
                    <Home className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-sm text-foreground">{house.name}</p>
                    <p className="text-xs text-muted-foreground">Código {house.id}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3">
          <Link
            to="/start/join"
            className="w-full flex items-center gap-4 bg-primary text-white px-5 py-4 rounded-2xl hover:bg-primary/90 transition-colors text-left group"
          >
            <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center flex-shrink-0">
              <QrCode className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-sm">Unirme a una casa</p>
              <p className="text-xs text-white/60 mt-0.5">Escanea el código o pega el enlace</p>
            </div>
            <ArrowRight className="w-4 h-4 text-white/60 ml-auto group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            to="/start/create"
            className="w-full flex items-center gap-4 bg-card border border-border px-5 py-4 rounded-2xl hover:bg-secondary transition-colors text-left group"
          >
            <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center flex-shrink-0">
              <Home className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-sm text-foreground">Crear una casa nueva</p>
              <p className="text-xs text-muted-foreground mt-0.5">Serás el anfitrión, invita al resto luego</p>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
