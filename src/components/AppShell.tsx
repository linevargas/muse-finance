import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  BarChart3,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  Menu,
  PiggyBank,
  Plus,
  Settings,
  Tags,
  Target,
  Wallet,
  X,
} from "lucide-react";
import { Doodles } from "./Doodles";
import { NotificationBell } from "./NotificationBell";
import { CelebrationWatcher } from "./CelebrationWatcher";
import { TransactionModal } from "./TransactionModal";
import { useFinance } from "@/lib/finance/store";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transacoes", label: "Transações", icon: Wallet },
  { to: "/calendario", label: "Calendário", icon: CalendarDays },
  { to: "/metas", label: "Metas", icon: Target },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/cartoes", label: "Cartões", icon: CreditCard },
  { to: "/categorias", label: "Categorias", icon: Tags },
  { to: "/configuracoes", label: "Configurações", icon: Settings },
] as const;

export function AppShell({
  eyebrow,
  title,
  subtitle,
  action,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState(false);
  const { settings } = useFinance();

  return (
    <div className="paper-grid min-h-screen bg-background">
      <TransactionModal open={modal} onOpenChange={setModal} />
      <CelebrationWatcher />

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-border bg-sidebar px-5 py-6 transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <PiggyBank className="size-5" />
            </span>
            <span className="font-display text-2xl leading-none text-primary">cofri</span>
          </Link>
          <button
            className="rounded-full p-2 text-muted-foreground lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Fechar menu"
          >
            <X className="size-4" />
          </button>
        </div>

        <button
          onClick={() => setModal(true)}
          className="sticker mt-7 flex w-full items-center justify-center gap-2 border border-primary/25 bg-accent px-4 py-3 text-sm font-bold tracking-wide text-accent-foreground uppercase"
        >
          <Plus className="size-4" /> Nova transação
        </button>

        <nav className="mt-7 flex flex-1 flex-col gap-1 overflow-y-auto">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              activeOptions={{ exact: item.to === "/" }}
              activeProps={{
                className: "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]",
              }}
              inactiveProps={{ className: "text-foreground/75 hover:bg-accent/60" }}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 hover:translate-x-1"
            >
              <item.icon className="size-5 shrink-0" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-4 rounded-2xl border border-border bg-card p-3">
          <p className="eyebrow">Perfil</p>
          <p className="font-display text-lg leading-tight">{settings.name}</p>
          <p className="truncate text-xs text-muted-foreground">{settings.email}</p>
        </div>
      </aside>

      {open && (
        <div
          className="fixed inset-0 z-30 bg-foreground/30 backdrop-blur-[2px] lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Content */}
      <div className="lg:pl-[264px]">
        <main className="paper-texture relative mx-auto max-w-[1180px] px-5 py-8 sm:px-8 lg:py-12">
          <Doodles seed={title.length} />
          <header className="relative z-10 mb-9 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <button
                className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold lg:hidden"
                onClick={() => setOpen(true)}
              >
                <Menu className="size-4" /> Menu
              </button>
              <p className="eyebrow">{eyebrow}</p>
              <h1 className="mt-1 text-4xl leading-[1.05] text-primary sm:text-5xl">{title}</h1>
              {subtitle && (
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <NotificationBell />
              {action}
            </div>
          </header>
          <div className="relative z-10 rise-in">{children}</div>
        </main>
      </div>
    </div>
  );
}
