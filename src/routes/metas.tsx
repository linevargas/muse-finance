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
      eyebrow="Objetivos"
      title="Metas"
      action={
        <button
          onClick={openNew}
          className="sticker flex items-center gap-2 bg-action px-5 py-3 text-sm font-bold text-action-foreground uppercase"
        >
          <Plus className="size-4" /> Nova meta
        </button>
      }
    >
      <section className="goals-overview">
        <div aria-hidden className="goals-checker" />
        <p className="club-overline">Guardado até agora</p>
        <div className="goals-overview-row">
          <div>
            <p className="goals-total"><CountUp value={totalSaved} format={fmt} /></p>
            <p className="mt-1 text-xs text-muted-foreground">de {fmt(totalTarget)} · faltam {fmt(Math.max(0, totalTarget - totalSaved))}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="club-dark-pill">{pct(totalSaved, totalTarget)}% do total</span>
            <span className="club-light-pill">{goals.length} metas</span>
          </div>
        </div>
        <div className="mt-5"><ProgressLine value={pct(totalSaved, totalTarget)} color="var(--foreground)" /></div>
        <p className="mt-2 font-hand text-lg text-primary">{pct(totalSaved, totalTarget)}% do caminho já percorrido</p>
      </section>

      <section className="goal-collection">
        <div className="mb-5 flex items-center justify-between">
          <p className="club-overline">Seus objetivos · {goals.length}</p>
          <span className="club-stamp">Small<br />steps<br />daily<small>um pouco por dia</small></span>
        </div>
        <div className="goal-list">
          {goals.map((g, i) => (
            <article key={g.id} className="goal-row">
              <div className={`goal-art goal-art-${i % 4}`}>
                {g.image ? <img src={g.image} alt="" width={160} height={160} loading="lazy" className="size-full object-cover" /> : <><CraftIcon icon={PiggyBank} tone={i % 2 ? "blue" : "pink"} size="xl" /><span className="font-hand text-lg">meu próximo passo</span></>}
              </div>
              <div className="goal-row-main">
                <p className="club-overline">Até {new Date(g.deadline).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</p>
                <h2 className="mt-2 font-display text-2xl">{g.name}</h2>
                {g.description && <p className="mt-1 text-xs text-muted-foreground">{g.description}</p>}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span><strong className="font-display text-xl text-foreground">{fmt(g.saved)}</strong> <span className="text-muted-foreground">guardados</span></span>
                  <span className="text-muted-foreground">Falta {fmt(Math.max(0, g.target - g.saved))}</span>
                </div>
                <div className="mt-3"><ProgressLine value={pct(g.saved, g.target)} color="var(--foreground)" /></div>
                <div className="mt-2 flex justify-between text-[10px] text-muted-foreground"><span>{pct(g.saved, g.target)}% concluído</span><span>Meta: {fmt(g.target)}</span></div>
              </div>
              <div className="goal-row-actions">
                <button className="club-icon-button" onClick={() => { setForm(g); setOpen(true); }} aria-label="Editar meta"><Pencil className="size-4" /></button>
                <button className="club-icon-button text-expense" onClick={() => removeGoal(g.id)} aria-label="Excluir meta"><Trash2 className="size-4" /></button>
              </div>
            </article>
          ))}
        </div>
        {goals.length === 0 && <div className="club-empty"><CraftIcon icon={PiggyBank} tone="pink" size="xl" /><h2 className="mt-5 font-display text-2xl">Crie sua primeira meta</h2><p className="mt-2 text-sm text-muted-foreground">Viagens, reserva de emergência, um carro novo — comece a juntar hoje.</p><button onClick={openNew} className="club-primary-button mt-6">Nova meta</button></div>}
      </section>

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
