import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CraftIcon } from "@/components/CraftIcon";
import { craftColor, CRAFT_COLORS } from "@/lib/finance/colors";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useFinance } from "@/lib/finance/store";
import { getIcon, ICON_KEYS } from "@/lib/finance/icons";
import { CATEGORY_PALETTE } from "@/lib/finance/seed";
import type { Category } from "@/lib/finance/types";

export const Route = createFileRoute("/categorias")({
  head: () => ({
    meta: [
      { title: "Categorias — Cofri" },
      {
        name: "description",
        content: "Crie categorias com ícone, cor e descrição para classificar cada lançamento.",
      },
      { property: "og:title", content: "Categorias — Cofri" },
      { property: "og:description", content: "Mais de 30 ícones para organizar seu dinheiro." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CategoriesPage,
});

const empty: Omit<Category, "id"> = {
  name: "",
  icon: "cart",
  color: CATEGORY_PALETTE[0],
  description: "",
};

function CategoriesPage() {
  const { categories, transactions, saveCategory, removeCategory } = useFinance();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Omit<Category, "id"> & { id?: string }>(empty);

  return (
    <AppShell
      eyebrow="Organização"
      title="Categorias com cara de coleção"
      subtitle="Cada categoria ganha ícone, cor e descrição — e pinta seus gráficos automaticamente."
      action={
        <button
          onClick={() => {
            setForm(empty);
            setOpen(true);
          }}
          className="sticker flex items-center gap-2 bg-action px-5 py-3 text-sm font-bold text-action-foreground uppercase"
        >
          <Plus className="size-4" /> Nova categoria
        </button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => {
          const Icon = getIcon(c.icon);
          const count = transactions.filter((t) => t.categoryId === c.id).length;
          return (
            <article key={c.id} className="card-soft card-hover group bg-soft-blush/35 p-4">
              <div className="flex items-start justify-between">
                <CraftIcon icon={Icon} swatch={craftColor(c.color)} size="lg" />
                <div className="flex gap-1 opacity-100 transition-opacity">
                  <button
                    className="rounded-full p-2 hover:bg-accent"
                    onClick={() => {
                      setForm(c);
                      setOpen(true);
                    }}
                    aria-label="Editar categoria"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    className="rounded-full p-2 text-expense hover:bg-accent"
                    onClick={() => removeCategory(c.id)}
                    aria-label="Excluir categoria"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              <h2 className="mt-3 text-xl text-primary">{c.name}</h2>
              <p className="text-sm text-muted-foreground">
                {c.description || `${count} lançamento${count === 1 ? "" : "s"}`}
              </p>
            </article>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl bg-card sm:max-w-[520px]">
          <DialogHeader className="text-left">
            <p className="eyebrow">{form.id ? "Editar categoria" : "Nova categoria"}</p>
            <DialogTitle className="font-display text-3xl font-bold text-primary">
              Dê identidade ao seu gasto
            </DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!form.name) return;
              saveCategory(form);
              setOpen(false);
            }}
          >
            <div>
              <Label className="eyebrow">Nome</Label>
              <Input
                className="mt-1.5 rounded-xl"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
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
              <Label className="eyebrow">Cor</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {CATEGORY_PALETTE.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setForm({ ...form, color })}
                    className={`size-8 rounded-full transition-transform hover:scale-110 ${
                      form.color === color ? "ring-2 ring-primary ring-offset-2" : ""
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Cor ${color}`}
                  />
                ))}
              </div>
            </div>
            <div>
              <Label className="eyebrow">Ícone</Label>
              <div className="mt-2 grid grid-cols-8 gap-2">
                {ICON_KEYS.map((key) => {
                  const Icon = getIcon(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setForm({ ...form, icon: key })}
                      className={`flex aspect-square items-center justify-center rounded-xl border transition-all hover:-translate-y-0.5 ${
                        form.icon === key ? "border-primary bg-accent" : "border-border bg-background"
                      }`}
                      aria-label={key}
                    >
                      <CraftIcon icon={Icon} size="xs" tone="blue" />
                    </button>
                  );
                })}
              </div>
            </div>
            <button
              type="submit"
              className="sticker w-full bg-action px-4 py-3 text-sm font-bold text-action-foreground uppercase"
            >
              Salvar categoria
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
