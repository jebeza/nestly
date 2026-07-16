import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CheckSquare, ShoppingCart, Bell, ArrowRight, Check, Menu, X, QrCode, ChevronRight } from "lucide-react";

const TASKS = [
  { text: "Limpiar el baño", done: true, time: "09:00" },
  { text: "Tender la ropa", done: true, time: "10:30" },
  { text: "Fregar los platos", done: false, time: "14:00" },
  { text: "Sacar al perro", done: false, time: "18:00" },
];

const SHOPPING = [
  { text: "Leche entera", qty: "2 L", done: true },
  { text: "Pan de molde", qty: "1 paq.", done: true },
  { text: "Tomates cherry", qty: "500 g", done: false },
  { text: "Detergente", qty: "1 bot.", done: false },
];

const FEATURES = [
  {
    icon: QrCode,
    title: "Entra sin registrarte",
    desc: "Escanea el código de la casa o abre el enlace y ya estás dentro. Sin formularios ni contraseñas.",
  },
  {
    icon: ShoppingCart,
    title: "Lista de la compra compartida",
    desc: "Añade lo que falta desde casa, táchalo en el súper. Todos lo ven al momento.",
  },
  {
    icon: Bell,
    title: "Avisos de lo que tienes pendiente",
    desc: "Cada mañana recibes un aviso con tus tareas del día.",
  },
];

const STEPS = [
  { num: "01", title: "Abre Nestly", desc: "Desde el navegador de tu móvil. Sin descargas." },
  { num: "02", title: "Comparte el código", desc: "El resto de la casa lo escanea o abre el enlace." },
  { num: "03", title: "Repartid las tareas", desc: "Cada uno sabe lo que le toca ese día." },
  { num: "04", title: "Recibe avisos", desc: "Te recordamos lo que tienes pendiente." },
];

const QR_SEED = [
  [1,1,1,1,1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,1,0,0,1,0,1,0,0,1,0,0,0,0,0,1],
  [1,0,1,1,1,0,1,0,1,0,1,0,1,0,1,0,1,1,1,0,1],
  [1,0,1,1,1,0,1,0,0,1,1,0,0,0,1,0,1,1,1,0,1],
  [1,0,1,1,1,0,1,0,1,1,0,1,1,0,1,0,1,1,1,0,1],
  [1,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1],
  [0,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0,0,0,0,0],
  [1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,0,1,1,0,1],
  [0,1,1,0,0,1,0,0,1,0,0,1,0,0,1,0,1,0,0,1,0],
  [1,0,1,1,0,1,1,1,0,1,0,0,1,1,0,1,1,1,0,0,1],
  [0,1,0,0,1,0,0,0,1,0,1,0,0,1,0,0,0,1,1,0,0],
  [1,1,0,1,0,1,1,0,0,1,1,0,1,0,1,1,0,0,1,1,0],
  [0,0,0,0,0,0,0,0,1,0,1,1,0,0,0,0,1,0,0,1,0],
  [1,1,1,1,1,1,1,0,0,1,0,1,1,0,1,0,1,1,0,0,1],
  [1,0,0,0,0,0,1,0,1,0,1,0,0,0,0,1,0,0,1,0,0],
  [1,0,1,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,0,1,0],
  [1,0,1,1,1,0,1,0,0,0,0,1,0,0,1,0,0,1,0,0,1],
  [1,0,1,1,1,0,1,0,1,1,0,0,1,0,0,1,0,0,1,1,0],
  [1,0,0,0,0,0,1,0,0,0,1,1,0,1,0,0,1,0,0,0,1],
  [1,1,1,1,1,1,1,0,1,0,1,0,1,0,1,0,0,1,0,1,0],
];

function QRMockup() {
  return (
    <div className="inline-flex flex-col gap-0 bg-white p-2.5 rounded-2xl shadow-md border border-border">
      {QR_SEED.map((row, ri) => (
        <div key={ri} className="flex">
          {row.map((cell, ci) => (
            <div key={ci} className={`w-2 h-2 ${cell ? "bg-primary" : "bg-white"}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

function HeroPhone({ activeTab }: { activeTab: "tasks" | "shop" }) {
  return (
    <div className="w-[220px] rounded-[2rem] border-[3px] border-foreground/20 bg-white shadow-xl overflow-hidden select-none">
      <div className="bg-primary px-4 pt-5 pb-4">
        <p className="text-primary-foreground/60 text-[10px] uppercase tracking-widest font-medium">Mi casa</p>
        <p className="text-primary-foreground text-sm font-semibold mt-0.5">Buenos días 👋</p>
      </div>
      <div className="flex border-b border-border bg-white">
        {["tasks", "shop"].map((tab) => (
          <div
            key={tab}
            className={`flex-1 py-2 text-center text-[11px] font-medium transition-colors ${
              activeTab === tab ? "text-primary border-b-2 border-primary" : "text-muted-foreground"
            }`}
          >
            {tab === "tasks" ? "Tareas" : "Compra"}
          </div>
        ))}
      </div>
      <div className="px-3 py-2 bg-white">
        {(activeTab === "tasks" ? TASKS : SHOPPING).map((item, i) => (
          <div key={i} className="flex items-center gap-2 py-1.5 px-2 rounded-xl mb-1 bg-secondary">
            <div
              className={`w-4 h-4 rounded-md flex items-center justify-center flex-shrink-0 ${
                item.done ? "bg-primary" : "border border-muted-foreground/40"
              }`}
            >
              {item.done && <Check className="w-2.5 h-2.5 text-white" />}
            </div>
            <span className={`text-[11px] flex-1 ${item.done ? "line-through text-muted-foreground" : "text-foreground"}`}>
              {item.text}
            </span>
            <span className="text-[10px] text-muted-foreground">{"time" in item ? item.time : item.qty}</span>
          </div>
        ))}
      </div>
      <div className="mx-3 mb-3 mt-1 flex items-center gap-2 bg-accent/10 rounded-xl px-3 py-2">
        <Bell className="w-3 h-3 text-accent flex-shrink-0" />
        <p className="text-[10px] text-foreground/70 font-medium">2 tareas pendientes hoy</p>
      </div>
    </div>
  );
}

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"tasks" | "shop">("tasks");

  useEffect(() => {
    const id = setInterval(() => setActiveTab((t) => (t === "tasks" ? "shop" : "tasks")), 3200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-5xl mx-auto px-6 flex items-center justify-between h-14">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded-xl flex items-center justify-center">
              <CheckSquare className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-semibold tracking-tight">Nestly</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a href="#como-funciona" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Cómo funciona
            </a>
            <Link
              to="/start"
              className="bg-primary text-white text-sm px-4 py-2 rounded-xl hover:bg-primary/90 transition-colors font-medium"
            >
              Entrar
            </Link>
          </div>
          <button className="md:hidden p-2 -mr-2" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        {menuOpen && (
          <div className="md:hidden border-t border-border bg-background px-6 py-4 flex flex-col gap-3">
            <a href="#como-funciona" className="text-sm text-muted-foreground" onClick={() => setMenuOpen(false)}>
              Cómo funciona
            </a>
            <Link
              to="/start"
              className="bg-primary text-white text-sm px-4 py-2.5 rounded-xl font-medium text-center"
              onClick={() => setMenuOpen(false)}
            >
              Entrar
            </Link>
          </div>
        )}
      </nav>

      <section className="pt-28 pb-20 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl lg:text-6xl font-normal leading-[1.1] mb-5" style={{ fontFamily: "'Instrument Serif', serif" }}>
              El hogar en orden, <span className="italic text-primary">sin esfuerzo</span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-sm">
              Tareas de limpieza y lista de la compra compartidas. Todo tu hogar coordinado desde el móvil.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/start"
                className="inline-flex items-center justify-center gap-2 bg-primary text-white px-6 py-3.5 rounded-xl font-medium hover:bg-primary/90 transition-colors"
              >
                Empezar ahora <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#como-funciona"
                className="inline-flex items-center justify-center border border-border text-foreground px-6 py-3.5 rounded-xl font-medium hover:bg-secondary transition-colors"
              >
                Cómo funciona
              </a>
            </div>
          </div>
          <div className="flex items-start justify-center lg:justify-end gap-6">
            <div className="flex flex-col items-center gap-3 pt-6">
              <QRMockup />
              <p className="text-xs text-muted-foreground text-center leading-snug">
                Entra sin
                <br />
                registrarte
              </p>
            </div>
            <div className="flex flex-col items-center gap-3">
              <HeroPhone activeTab={activeTab} />
              <div className="flex gap-1.5">
                {(["tasks", "shop"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${activeTab === tab ? "bg-primary" : "bg-muted"}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-card border-y border-border">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-medium text-primary uppercase tracking-widest mb-10 text-center">Qué puedes hacer</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl border border-border bg-background hover:border-primary/25 hover:bg-secondary/50 transition-all duration-200"
              >
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mb-5">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2 text-foreground">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-medium text-primary uppercase tracking-widest mb-3 text-center">Cómo funciona</p>
          <h2 className="text-4xl font-normal text-center mb-14" style={{ fontFamily: "'Instrument Serif', serif" }}>
            Listo en dos minutos
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-0">
            {STEPS.map((step, i) => (
              <div key={i} className="relative flex flex-col p-5 border-border border-b md:border-b-0 md:border-r last:border-r-0">
                <span
                  className="text-4xl font-light mb-3 leading-none"
                  style={{ fontFamily: "'Instrument Serif', serif", color: "var(--muted)" }}
                >
                  {step.num}
                </span>
                <p className="font-semibold text-sm mb-1 text-foreground">{step.title}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                {i < STEPS.length - 1 && (
                  <ChevronRight className="hidden md:block absolute -right-3 top-8 w-5 h-5 text-border z-10 bg-background" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-6 bg-secondary border-t border-border">
        <div className="max-w-lg mx-auto text-center">
          <h2 className="text-4xl lg:text-5xl font-normal leading-tight mb-4" style={{ fontFamily: "'Instrument Serif', serif" }}>
            Tu hogar, <span className="italic text-primary">coordinado</span>
          </h2>
          <p className="text-muted-foreground mb-8">Comparte el código con tu casa y en dos minutos todo el mundo está dentro.</p>
          <Link
            to="/start"
            className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-xl font-medium hover:bg-primary/90 transition-colors"
          >
            Empezar ahora <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border py-8 px-6 bg-background">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded-lg flex items-center justify-center">
              <CheckSquare className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-sm">Nestly</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Privacidad
            </a>
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Términos
            </a>
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Contacto
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
