import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Download, Moon, Plus, Sun, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useFinance } from "@/lib/finance/store";
import { formatCurrency } from "@/lib/finance/format";

export const Route = createFileRoute("/configuracoes")({
  head: () => ({
    meta: [
      { title: "Configurações — Cofri" },
      {
        name: "description",
        content: "Perfil, tema claro e escuro, moeda, contas bancárias, notificações e backup.",
      },
      { property: "og:title", content: "Configurações — Cofri" },
      { property: "og:description", content: "Personalize a plataforma do seu jeito." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { settings, updateSettings, accounts, saveAccount, removeAccount, resetData, ...data } =
    useFinance();
  const [newAccount, setNewAccount] = useState({ bank: "", name: "", balance: 0 });

  const exportBackup = () => {
    const blob = new Blob(
      [JSON.stringify({ settings, accounts, ...data }, (k, v) => (typeof v === "function" ? undefined : v), 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cofri-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      eyebrow="Ajustes"
      title="A plataforma do seu jeito"
      subtitle="Perfil, aparência, moeda, contas bancárias e preferências de notificação."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card-soft p-6">
          <p className="eyebrow">Perfil</p>
          <h2 className="mb-4 text-2xl text-primary">Quem está no comando</h2>
          <div className="space-y-3">
            <div>
              <Label className="eyebrow">Nome</Label>
              <Input
                className="mt-1.5 rounded-xl"
                value={settings.name}
                onChange={(e) => updateSettings({ name: e.target.value })}
              />
            </div>
            <div>
              <Label className="eyebrow">E-mail</Label>
              <Input
                className="mt-1.5 rounded-xl"
                value={settings.email}
                onChange={(e) => updateSettings({ email: e.target.value })}
              />
            </div>
          </div>
        </section>

        <section className="card-soft p-6">
          <p className="eyebrow">Aparência e moeda</p>
          <h2 className="mb-4 text-2xl text-primary">Como a Cofri se veste</h2>
          <div className="flex gap-2">
            {(
              [
                ["light", "Claro", Sun],
                ["dark", "Escuro", Moon],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                key={value}
                onClick={() => updateSettings({ theme: value })}
                className={`flex flex-1 items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 ${
                  settings.theme === value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card"
                }`}
              >
                <Icon className="size-4" /> {label}
              </button>
            ))}
          </div>
          <div className="mt-4">
            <Label className="eyebrow">Moeda</Label>
            <select
              className="mt-1.5 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm"
              value={settings.currency}
              onChange={(e) => updateSettings({ currency: e.target.value as typeof settings.currency })}
            >
              <option value="BRL">Real (R$)</option>
              <option value="USD">Dólar ($)</option>
              <option value="EUR">Euro (€)</option>
            </select>
          </div>
        </section>

        <section className="card-soft p-6">
          <p className="eyebrow">Notificações</p>
          <h2 className="mb-4 text-2xl text-primary">O que vale um aviso</h2>
          <div className="space-y-3">
            {(
              [
                ["weekly", "Resumo semanal por e-mail"],
                ["bills", "Contas próximas do vencimento"],
                ["goals", "Progresso das metas"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3 text-sm font-semibold"
              >
                {label}
                <Switch
                  checked={settings.notifications[key]}
                  onCheckedChange={(v) =>
                    updateSettings({ notifications: { ...settings.notifications, [key]: v } })
                  }
                />
              </label>
            ))}
          </div>
        </section>

        <section className="card-soft p-6">
          <p className="eyebrow">Contas bancárias</p>
          <h2 className="mb-4 text-2xl text-primary">Onde o dinheiro dorme</h2>
          <ul className="space-y-2">
            {accounts.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold">
                    {a.bank} · {a.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatCurrency(a.balance, settings.currency)}
                  </p>
                </div>
                <button
                  onClick={() => removeAccount(a.id)}
                  className="rounded-full p-2 text-expense hover:bg-accent"
                  aria-label="Remover conta"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <form
            className="mt-4 flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newAccount.bank) return;
              saveAccount(newAccount);
              setNewAccount({ bank: "", name: "", balance: 0 });
            }}
          >
            <Input
              className="w-32 rounded-xl"
              placeholder="Banco"
              value={newAccount.bank}
              onChange={(e) => setNewAccount({ ...newAccount, bank: e.target.value })}
            />
            <Input
              className="w-32 rounded-xl"
              placeholder="Apelido"
              value={newAccount.name}
              onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })}
            />
            <Input
              className="w-28 rounded-xl"
              type="number"
              placeholder="Saldo"
              value={newAccount.balance || ""}
              onChange={(e) => setNewAccount({ ...newAccount, balance: Number(e.target.value) })}
            />
            <button className="sticker flex items-center gap-1.5 bg-action px-4 py-2 text-xs font-bold text-action-foreground uppercase">
              <Plus className="size-3.5" /> Adicionar
            </button>
          </form>
        </section>

        <section className="card-soft bg-accent/40 p-6 lg:col-span-2">
          <p className="eyebrow">Backup dos dados</p>
          <h2 className="text-2xl text-primary">Seus dados são seus</h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Hoje tudo fica salvo neste navegador. A estrutura já está pronta para sincronizar com banco
            de dados e autenticação em uma próxima etapa.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={exportBackup}
              className="sticker flex items-center gap-2 bg-action px-4 py-2.5 text-xs font-bold text-action-foreground uppercase"
            >
              <Download className="size-4" /> Exportar backup
            </button>
            <button
              onClick={resetData}
              className="rounded-full border border-border px-4 py-2.5 text-xs font-bold uppercase hover:bg-card"
            >
              Restaurar dados de exemplo
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
