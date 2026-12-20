import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { BarChart3, CreditCard, LayoutDashboard, Menu, Plus, Settings, Tags, Target, Wallet, X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { NotificationBell } from "./NotificationBell";
import { CelebrationWatcher } from "./CelebrationWatcher";
import { TransactionModal } from "./TransactionModal";
import { useFinance } from "@/lib/finance/store";

const NAV = [
  { to: "/", label: "Geral", icon: LayoutDashboard },
  { to: "/transacoes", label: "Transações", icon: Wallet },
  { to: "/metas", label: "Metas", icon: Target },
  { to: "/cartoes", label: "Cartões", icon: CreditCard },
  { to: "/categorias", label: "Categorias", icon: Tags },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
] as const;

export function AppShell({ eyebrow, title, subtitle, action, children }: {
  eyebrow: string; title: ReactNode; subtitle?: string; action?: ReactNode; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState(false);
  const { settings } = useFinance();
  const date = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const initials = settings.name.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0]).join("");
  return (
    <div className="club-app min-h-screen bg-background">
      <TransactionModal open={modal} onOpenChange={setModal} />
      <CelebrationWatcher />
      <aside className={`club-sidebar ${open ? "is-open" : ""}`}>
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Cofri — início"><BrandMark /></Link>
          <button aria-label="Fechar menu" className="p-2 lg:hidden" onClick={() => setOpen(false)}><X className="size-4" /></button>
        </div>
        <p className="club-overline mb-3 mt-12 px-3">Navegar</p>
        <nav aria-label="Navegação principal" className="flex flex-col gap-2">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setOpen(false)} activeOptions={{ exact: item.to === "/" }}
              activeProps={{ className: "is-active" }} className="club-nav-link">
              <item.icon className="size-[18px] shrink-0" /><span>{item.label}</span><span className="club-nav-dot" />
            </Link>
          ))}
        </nav>
        <div className="club-sidebar-note">
          <span aria-hidden className="pattern-checker absolute -right-1 -top-1 size-10 rotate-12 rounded-lg opacity-70" />
          <p className="font-display text-base">cada real <em className="text-primary">contado</em></p>
          <p className="mt-1 text-[11px] text-muted-foreground">Registre hoje, entenda amanhã.</p>
        </div>
        <Link to="/configuracoes" onClick={() => setOpen(false)} activeProps={{ className: "is-active" }} className="club-nav-link mt-4">
          <Settings className="size-[18px]" /> Configurações
        </Link>
        <p className="mt-4 truncate px-3 text-[10px] text-muted-foreground" title={settings.email}>{settings.name} · {settings.email}</p>
      </aside>
      {open && <button aria-label="Fechar menu" className="fixed inset-0 z-30 bg-foreground/25 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="club-workspace">
        <div className="club-topbar">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={() => setOpen(true)} aria-label="Menu" className="p-2 lg:hidden"><Menu className="size-5" /></button>
            <p className="club-date">{date}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <NotificationBell />
            <button onClick={() => setModal(true)} className="club-primary-button"><Plus className="size-4" /><span>Nova transação</span></button>
            <Link to="/configuracoes" aria-label="Meu perfil" title={settings.name} className="club-avatar">{initials}</Link>
          </div>
        </div>
        <main className="club-main">
          <header className="club-page-header">
            <div className="min-w-0">
              <p className="club-overline">{eyebrow}</p>
              <h1 className="club-page-title">{title}</h1>
              {subtitle && <p className="club-page-subtitle">{subtitle}</p>}
            </div>
            {action && <div className="club-page-action">{action}</div>}
          </header>
          <div className="club-page-content">{children}</div>
        </main>
      </div>
    </div>
  );
}
