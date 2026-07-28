import { createFileRoute } from "@tanstack/react-router";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { streamText } from "ai";

type Body = {
  question?: unknown;
  history?: unknown;
  snapshot?: unknown;
};

const SYSTEM = `Você é o Cofri, o assistente financeiro pessoal de um app brasileiro de planejamento financeiro.
Responda SEMPRE em português do Brasil, de forma curta (1 a 4 frases), calorosa e objetiva.
Use EXCLUSIVAMENTE os dados do JSON fornecido pelo usuário como fonte de verdade — nunca invente valores.
Formate dinheiro como R$ 1.234,56. Se a informação não existir nos dados, diga isso com gentileza e sugira o que cadastrar.
Você pode somar, comparar e projetar com base nos dados (ex.: saldo do próximo mês = receitas previstas − despesas previstas daquele mês).
Não use markdown pesado; no máximo listas curtas com hífen.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as Body;
        const question = typeof body.question === "string" ? body.question.trim() : "";
        if (!question) return new Response("Pergunta obrigatória", { status: 400 });

        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

        const history = Array.isArray(body.history)
          ? (body.history as { role: "user" | "assistant"; content: string }[]).slice(-8)
          : [];

        const gateway = createOpenAICompatible({
          name: "lovable-gateway",
          baseURL: "https://ai.gateway.lovable.dev/v1",
          headers: { "Lovable-API-Key": key },
        });

        try {
          const result = streamText({
            model: gateway("google/gemini-3.6-flash"),
            system: SYSTEM,
            messages: [
              ...history.map((m) => ({ role: m.role, content: m.content }) as const),
              {
                role: "user" as const,
                content: `Dados atuais do app (JSON):\n${JSON.stringify(body.snapshot).slice(0, 60000)}\n\nPergunta: ${question}`,
              },
            ],
          });
          return result.toTextStreamResponse();
        } catch {
          return new Response("Falha ao consultar o assistente", { status: 502 });
        }
      },
    },
  },
});
