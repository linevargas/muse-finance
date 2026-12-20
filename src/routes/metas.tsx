import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PiggyBank, Pencil, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CraftIcon } from "@/components/CraftIcon";
import { CountUp, ProgressLine } from "@/components/Motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useFinance } from "@/lib/finance/store";
import { formatCurrency, pct } from "@/lib/finance/format";
import type { Goal } from "@/lib/finance/types";

export const Route = createFileRoute("/metas")({
  head: () => ({
    meta: [
      { title: "Metas — Cofri" },
      {
        name: "description",
        content: "Cards em estilo scrapbook para acompanhar viagens, imóveis e reserva de emergência.",
      },
      { property: "og:title", content: "Metas — Cofri" },
      { property: "og:description", content: "Seus sonhos com prazo, progresso e imagem de capa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GoalsPage,
});

const emptyGoal = { name: "", target: 0, saved: 0, deadline: "", description: "", image: "" };

function GoalsPage() {
  const { goals, settings, saveGoal, removeGoal } = useFinance();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Omit<Goal, "id"> & { id?: string }>(emptyGoal);
  const fmt = (n: number) => formatCurrency(n, settings.currency);

  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);

  const openNew = () => {
    setForm(emptyGoal);
    setOpen(true);
  };

  const onImage = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, image: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  return (
    <AppShell
      eyebrow="Sonhos com prazo"
      title="Metas que parecem um álbum de recortes"
      subtitle="Guarde, acompanhe e comemore. Cada meta ganha imagem, prazo e barra de progresso."
      action={
        <button
          onClick={openNew}
          className="sticker flex items-center gap-2 bg-action px-5 py-3 text-sm font-bold text-action-foreground uppercase"
        >
          <Plus className="size-4" /> Nova meta
        </button>
      }
    >
      <section className="card-soft relative overflow-hidden bg-accent/40 p-7">
        <div className="flex flex-wrap items-center gap-6">
          <CraftIcon icon={PiggyBank} tone="lime" size="xl" />
          <div className="flex-1">
            <p className="eyebrow">Total guardado</p>
            <p className="font-display text-5xl text-primary">
              <CountUp value={totalSaved} format={fmt} />
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="eyebrow">Meta total</p>
              <p className="font-display text-2xl">{fmt(totalTarget)}</p>
            </div>
            <div>
              <p className="eyebrow">Falta guardar</p>
              <p className="font-display text-2xl text-terracotta">
                {fmt(Math.max(0, totalTarget - totalSaved))}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6">
          <ProgressLine value={pct(totalSaved, totalTarget)} color="var(--primary)" />
          <p className="mt-2 font-hand text-xl text-terracotta">
            {pct(totalSaved, totalTarget)}% do caminho já percorrido
          </p>
        </div>
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {goals.map((g, i) => (
          <article
            key={g.id}
            className="card-soft card-hover group relative overflow-hidden p-6 pt-11"
            style={{ rotate: i % 2 ? "0.5deg" : "-0.5deg" }}
          >
            <div aria-hidden className={`absolute inset-x-0 top-0 h-5 ${i % 2 ? "pattern-vichy" : "pattern-stripes"}`} />
            {g.image && (
              <img
                src={g.image}
                alt=""
                width={600}
                height={400}
                loading="lazy"
                className="absolute inset-0 size-full object-cover opacity-20"
              />
            )}
            <div className="relative">
              <div className="flex items-start justify-between">
                <div>
                  <p className="eyebrow">
                    Até {new Date(g.deadline).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
                  </p>
                  <h2 className="mt-1 text-3xl text-primary">{g.name}</h2>
                </div>
                <div className="flex gap-1 opacity-100 transition-opacity">
                  <button
                    className="rounded-full p-2 hover:bg-accent"
                    onClick={() => {
                      setForm(g);
                      setOpen(true);
                    }}
                    aria-label="Editar meta"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    className="rounded-full p-2 text-expense hover:bg-accent"
                    onClick={() => removeGoal(g.id)}
                    aria-label="Excluir meta"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              {g.description && (
                <p className="mt-2 text-sm text-muted-foreground">{g.description}</p>
              )}
              <div className="mt-5 flex items-end justify-between">
                <div>
                  <p className="eyebrow">Guardado</p>
                  <p className="font-display text-2xl text-income">{fmt(g.saved)}</p>
                </div>
                <div className="text-right">
                  <p className="eyebrow">Falta</p>
                  <p className="font-display text-2xl text-terracotta">
                    {fmt(Math.max(0, g.target - g.saved))}
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <ProgressLine value={pct(g.saved, g.target)} color="var(--terracotta)" />
                <div className="mt-2 flex justify-between text-xs font-semibold text-muted-foreground">
                  <span>{pct(g.saved, g.target)}% concluído</span>
                  <span>Meta: {fmt(g.target)}</span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl bg-card sm:max-w-[520px]">
          <DialogHeader className="text-left">
            <p className="eyebrow">{form.id ? "Editar meta" : "Nova meta"}</p>
            <DialogTitle className="font-display text-3xl font-bold text-primary">
              O que você quer conquistar?
            </DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!form.name) return;
              saveGoal(form);
              setOpen(false);
            }}
          >
            <div>
              <Label className="eyebrow">Nome</Label>
              <Input
                className="mt-1.5 rounded-xl"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Euro Summer 2027"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label className="eyebrow">Objetivo</Label>
                <Input
                  className="mt-1.5 rounded-xl"
                  type="number"
                  value={form.target || ""}
                  onChange={(e) => setForm({ ...form, target: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label className="eyebrow">Já guardado</Label>
                <Input
                  className="mt-1.5 rounded-xl"
                  type="number"
                  value={form.saved || ""}
                  onChange={(e) => setForm({ ...form, saved: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label className="eyebrow">Prazo</Label>
                <Input
                  className="mt-1.5 rounded-xl"
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label className="eyebrow">Descrição</Label>
              <Textarea
                rows={2}
                className="mt-1.5 rounded-xl"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div>
              <Label className="eyebrow">Imagem de capa</Label>
              <Input
                className="mt-1.5 rounded-xl"
                type="file"
                accept="image/*"
                onChange={(e) => onImage(e.target.files?.[0])}
              />
            </div>
            <button
              type="submit"
              className="sticker w-full bg-action px-4 py-3 text-sm font-bold text-action-foreground uppercase"
            >
              Salvar meta
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
