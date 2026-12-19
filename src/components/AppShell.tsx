import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  Menu,
  Plus,
  Settings,
  Tags,
  Target,
  Wallet,
  X,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { CraftIcon } from "./CraftIcon";
import { Doodles } from "./Doodles";
import { NotificationBell } from "./NotificationBell";
import { CelebrationWatcher } from "./CelebrationWatcher";
import { TransactionModal } from "./TransactionModal";
import { useFinance } from "@/lib/finance/store";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, tone: "pink" },
  { to: "/transacoes", label: "Transações", icon: Wallet, tone: "blue" },
  { to: "/metas", label: "Metas", icon: Target, tone: "lime" },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3, tone: "blush" },
  { to: "/cartoes", label: "Cartões", icon: CreditCard, tone: "pink" },
  { to: "/categorias", label: "Categorias", icon: Tags, tone: "blue" },
  { to: "/configuracoes", label: "Configurações", icon: Settings, tone: "lime" },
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
    <div className="min-h-screen bg-background">
      <TransactionModal open={modal} onOpenChange={setModal} />
      <CelebrationWatcher />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col border-r border-sidebar-border bg-sidebar px-5 py-6 transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-1">
          <Link to="/" aria-label="Cofri — início" className="rounded-xl">
            <BrandMark />
          </Link>
          <button
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Fechar menu"
          >
            <X className="size-4" />
          </button>
        </div>

        <button
          onClick={() => setModal(true)}
          className="sticker mt-8 flex w-full items-center justify-center gap-2 bg-action px-4 py-3.5 text-xs font-bold tracking-[0.1em] text-action-foreground uppercase"
        >
          <Plus className="size-4" /> Nova transação
        </button>

        <nav aria-label="Navegação principal" className="mt-7 flex flex-1 flex-col gap-1.5 overflow-y-auto">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              activeOptions={{ exact: item.to === "/" }}
              activeProps={{
                className: "bg-action text-action-foreground shadow-[var(--shadow-soft)]",
              }}
              inactiveProps={{ className: "text-foreground/80 hover:bg-secondary" }}
              className="group flex items-center gap-3 rounded-[17px_20px_16px_19px] px-3 py-2 text-sm font-semibold transition-all duration-200 hover:translate-x-1"
            >
              <CraftIcon icon={item.icon} tone={item.tone} size="sm" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="pattern-vichy mt-5 h-5 shrink-0 rounded-lg opacity-70" aria-hidden="true" />
        <div className="stitch-border mt-3 rounded-[22px_25px_20px_24px] bg-secondary p-4">
          <p className="eyebrow">Perfil</p>
          <p className="mt-1 truncate font-display text-lg leading-tight text-primary">{settings.name}</p>
          <p className="truncate text-xs text-muted-foreground">{settings.email}</p>
        </div>
      </aside>

      {open && (
        <button
          aria-label="Fechar menu"
          className="fixed inset-0 z-30 bg-foreground/30 backdrop-blur-[2px] lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="lg:pl-[272px]">
        <main className="relative mx-auto max-w-[1200px] px-5 py-8 sm:px-8 lg:py-11">
          <Doodles seed={title.length} />
          <header className="relative z-10 mb-9 flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <button
                className="tag-chip mb-4 bg-card lg:hidden"
                onClick={() => setOpen(true)}
              >
                <Menu className="size-4" /> Menu
              </button>
              <p className="eyebrow inline-block rounded-full bg-lime-cream px-3 py-1.5">{eyebrow}</p>
              <h1 className="mt-3 max-w-[720px] text-4xl leading-[1.04] text-primary sm:text-[3.35rem]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                  {subtitle}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <NotificationBell />
              {action}
            </div>
          </header>
          <div className="rise-in relative z-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
