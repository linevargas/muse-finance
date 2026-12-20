import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { FinanceProvider } from "../lib/finance/store";
import { BrandMark } from "../components/BrandMark";

function NotFoundComponent() {
  return (
    <div className="pattern-grid-soft flex min-h-screen items-center justify-center bg-background px-4">
      <div className="card-soft stitch-border max-w-md p-10 text-center">
        <div className="mb-6 flex justify-center"><BrandMark /></div>
        <p className="eyebrow">Página não encontrada</p>
        <h1 className="mt-3 text-7xl text-primary">404</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Esta página saiu do lugar ou não faz mais parte do nosso clube.
        </p>
        <Link
          to="/"
          className="sticker mt-7 inline-flex items-center justify-center bg-action px-5 py-3 text-xs font-bold tracking-[0.08em] text-action-foreground uppercase"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="card-soft stitch-border max-w-md p-9 text-center">
        <div className="mb-6 flex justify-center"><BrandMark compact /></div>
        <p className="eyebrow">Um fio saiu do lugar</p>
        <h1 className="mt-3 text-3xl text-primary">Esta página não carregou</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Algo inesperado aconteceu. Você pode tentar novamente ou voltar ao início.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="sticker inline-flex items-center justify-center bg-action px-5 py-3 text-xs font-bold text-action-foreground uppercase"
          >
            Tentar novamente
          </button>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-[15px_18px_14px_17px] border border-input bg-card px-5 py-3 text-xs font-bold text-foreground uppercase transition-colors hover:bg-secondary"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "author", content: "Cofri" },
      { name: "theme-color", content: "#FFEFE6" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Figtree:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700;9..144,900&display=swap",
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <FinanceProvider>
        <Outlet />
      </FinanceProvider>
    </QueryClientProvider>
  );
}
