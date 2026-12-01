import Link from "next/link";
import MaterialIcon from "@/components/MaterialIcon";
import type { TemaYomaDesk } from "@/lib/yomadesk/tema";
import type { Locale } from "@/content/yoma";
import type { visaoGeral } from "@/lib/yomadesk/queries";
import StatusBadge from "./StatusBadge";
import GraficoEvolucao, { type PontoEvolucao } from "./graficos/GraficoEvolucao";
import FaturasPorCliente, { type FaturaLinha } from "./graficos/FaturasPorCliente";

type Visao = Awaited<ReturnType<typeof visaoGeral>>;

type Props = {
  tema: Exclude<TemaYomaDesk, "v0">;
  locale: Locale;
  titulo: string;
  subtitulo: string;
  rotulos: {
    clientes: string;
    faturasAbertas: string;
    pacotesEsgotando: string;
    faturasAbertoTitulo: string;
    pacotesVencendoTitulo: string;
    pacotesEsgotandoTitulo: string;
    nenhumPacoteVencendo: string;
    nenhumPacoteLimite: string;
    nenhumaFaturaAberta: string;
    vence: (data: string) => string;
    creditoRestando: (n: number) => string;
  };
  visao: Visao;
  evolucao?: PontoEvolucao[];
  faturasLista?: FaturaLinha[];
  formatarData: (data: Date | string | null) => string;
};

const TEXTOS: Record<Locale, { fatura: string; valorAberto: string }> = {
  it: { fatura: "Fattura", valorAberto: "Totale aperto" },
  en: { fatura: "Invoice", valorAberto: "Open total" },
  pt: { fatura: "Fatura", valorAberto: "Total em aberto" },
};

const TEXTOS_V1: Record<Locale, { evolucao: string; porCliente: string; valor: string }> = {
  it: { evolucao: "Evoluzione mensile", porCliente: "Fatture per cliente", valor: "Totale" },
  en: { evolucao: "Monthly evolution", porCliente: "Invoices by client", valor: "Total" },
  pt: { evolucao: "Evolução mensal", porCliente: "Faturas por cliente", valor: "Total" },
};

const intlLocale = (locale: Locale) => (locale === "it" ? "it-CH" : locale === "en" ? "en-CH" : "pt-BR");

export default function DashboardTema({ tema, locale, titulo, subtitulo, rotulos, visao, evolucao, faturasLista, formatarData }: Props) {
  const v1 = tema === "v1";
  const { pacotesVencendo, pacotesEsgotando, faturasEmAberto, totalClientes } = visao;
  const totalAberto = faturasEmAberto.reduce((soma, f) => soma + Number(f.total || 0), 0);
  const moeda = (n: number) =>
    `CHF ${n.toLocaleString(intlLocale(locale), { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const kpis = [
    { icone: "groups", valor: String(totalClientes), rotulo: rotulos.clientes, cor: v1 ? "#1E2D44" : "#7dd3fc" },
    { icone: "receipt_long", valor: String(faturasEmAberto.length), rotulo: rotulos.faturasAbertas, cor: v1 ? "#A89355" : "#c4b5fd" },
    { icone: "payments", valor: moeda(totalAberto), rotulo: TEXTOS[locale].valorAberto, cor: v1 ? "#1E2D44" : "#86efac" },
    { icone: "warning", valor: String(pacotesEsgotando.length), rotulo: rotulos.pacotesEsgotando, cor: v1 ? "#A89355" : "#fca5a5" },
  ];

  const cartao = v1
    ? "rounded-xl border border-[#e2e8f0] border-t-[3px] border-t-[#1e2d44] bg-white p-5 shadow-sm"
    : "rounded-3xl border border-white/20 bg-[rgba(15,20,32,0.42)] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.25)] backdrop-blur-[22px]";

  return (
    <div className="max-w-6xl space-y-6 px-4 py-8 sm:px-8">
      {/* Cabeçalho do painel */}
      {v1 ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#1e2d44] px-6 py-5 text-white">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#A89355]">YomaDesk</p>
            <h1 className="mt-1 text-xl font-black uppercase tracking-tight">{titulo}</h1>
            <p className="mt-1 text-xs text-white/60">{subtitulo}</p>
          </div>
          <span className="rounded-full border border-[#A89355]/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#A89355]">
            {new Date().toLocaleDateString(intlLocale(locale))}
          </span>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-[32px] border border-white/20 bg-[rgba(15,20,32,0.42)] px-8 py-8 shadow-[0_8px_40px_rgba(0,0,0,0.3)] backdrop-blur-[24px]">
          <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-sky-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 size-72 rounded-full bg-violet-400/15 blur-3xl" />
          <p className="relative text-[11px] font-semibold uppercase tracking-[4px] text-sky-200/80">YomaDesk</p>
          <h1 className="relative mt-2 bg-gradient-to-r from-white via-sky-100 to-violet-200 bg-clip-text text-3xl font-semibold text-transparent">
            {titulo}
          </h1>
          <p className="relative mt-2 max-w-xl text-sm text-white/70">{subtitulo}</p>
        </div>
      )}

      {/* Indicadores */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.rotulo} className={cartao}>
            <div className="flex items-start justify-between">
              <span
                className="flex size-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: v1 ? "#f1f5f9" : `${k.cor}33`, color: k.cor }}
              >
                <MaterialIcon name={k.icone} className="text-[20px]" />
              </span>
              <span className="h-1.5 w-12 rounded-full" style={{ background: v1 ? "#A89355" : k.cor, opacity: 0.8 }} />
            </div>
            <p className={`mt-4 text-2xl font-semibold tabular-nums ${v1 ? "text-[#1e2d44]" : "text-white"}`}>{k.valor}</p>
            <p className={`mt-1 text-xs uppercase tracking-wider ${v1 ? "text-slate-500" : "text-white/60"}`}>{k.rotulo}</p>
          </div>
        ))}
      </div>

      {v1 && evolucao && faturasLista && (
        <div className="grid gap-6 xl:grid-cols-2">
          <section className={cartao}>
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#1e2d44]">{TEXTOS_V1[locale].evolucao}</h2>
            <GraficoEvolucao dados={evolucao} rotuloValor={TEXTOS_V1[locale].valor} />
          </section>
          <section className={cartao}>
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#1e2d44]">{TEXTOS_V1[locale].porCliente}</h2>
            <FaturasPorCliente faturas={faturasLista} locale={locale} />
          </section>
        </div>
      )}

      {!v1 && (
        <AnaliseV3 faturas={faturasEmAberto} pacotes={[...pacotesVencendo, ...pacotesEsgotando]} locale={locale} />
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Faturas em aberto */}
        <section className={`${cartao} xl:col-span-2`}>
          <h2 className={`mb-4 text-sm font-bold uppercase tracking-wider ${v1 ? "text-[#1e2d44]" : "text-white"}`}>
            {rotulos.faturasAbertoTitulo}
          </h2>
          {faturasEmAberto.length === 0 ? (
            <p className={`text-sm ${v1 ? "text-slate-500" : "text-white/60"}`}>{rotulos.nenhumaFaturaAberta}</p>
          ) : (
            <div className="overflow-hidden rounded-lg">
              <table className="w-full text-sm">
                <thead>
                  <tr className={v1 ? "bg-[#1e2d44] text-white" : "bg-white/[0.06] text-white/80"}>
                    <th className="px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wider">{TEXTOS[locale].fatura}</th>
                    <th className="px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wider">Status</th>
                    <th className="px-3 py-2 text-right text-[11px] font-bold uppercase tracking-wider">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {faturasEmAberto.map((f) => (
                    <tr key={f.id} className={`border-t ${v1 ? "border-slate-200 text-[#1e2d44]" : "border-white/10 text-white"}`}>
                      <td className="px-3 py-2.5">
                        <span className="font-medium">{f.numero}</span>
                        <span className={`ml-2 ${v1 ? "text-slate-500" : "text-white/60"}`}>{f.clienteNome}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge status={f.status} locale={locale} />
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums">CHF {f.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Pacotes: vencendo e esgotando */}
        <div className="space-y-6">
          <section className={cartao}>
            <h2 className={`mb-3 text-sm font-bold uppercase tracking-wider ${v1 ? "text-[#1e2d44]" : "text-white"}`}>
              {rotulos.pacotesVencendoTitulo}
            </h2>
            {pacotesVencendo.length === 0 ? (
              <p className={`text-sm ${v1 ? "text-slate-500" : "text-white/60"}`}>{rotulos.nenhumPacoteVencendo}</p>
            ) : (
              <ul className="space-y-3">
                {pacotesVencendo.map((p) => (
                  <li key={p.id} className={`text-sm ${v1 ? "text-[#1e2d44]" : "text-white"}`}>
                    <Link href={`/yomadesk/clientes/${p.clienteId}`} className="font-medium hover:underline">
                      {p.clienteNome}
                    </Link>
                    <p className={`text-xs ${v1 ? "text-slate-500" : "text-white/60"}`}>
                      {p.descricao} · {rotulos.vence(formatarData(p.validadeEm))}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={cartao}>
            <h2 className={`mb-3 text-sm font-bold uppercase tracking-wider ${v1 ? "text-[#1e2d44]" : "text-white"}`}>
              {rotulos.pacotesEsgotandoTitulo}
            </h2>
            {pacotesEsgotando.length === 0 ? (
              <p className={`text-sm ${v1 ? "text-slate-500" : "text-white/60"}`}>{rotulos.nenhumPacoteLimite}</p>
            ) : (
              <ul className="space-y-3">
                {pacotesEsgotando.map((p) => {
                  const restante = p.creditosTotais - p.creditosUsados;
                  const pct = p.creditosTotais > 0 ? Math.min(100, Math.round((p.creditosUsados / p.creditosTotais) * 100)) : 100;
                  return (
                    <li key={p.id} className={`text-sm ${v1 ? "text-[#1e2d44]" : "text-white"}`}>
                      <div className="flex items-center justify-between gap-2">
                        <Link href={`/yomadesk/clientes/${p.clienteId}`} className="font-medium hover:underline">
                          {p.clienteNome}
                        </Link>
                        <span className={`text-xs ${v1 ? "text-slate-500" : "text-white/60"}`}>{rotulos.creditoRestando(restante)}</span>
                      </div>
                      <div className={`mt-1.5 h-1.5 overflow-hidden rounded-full ${v1 ? "bg-slate-200" : "bg-white/15"}`}>
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, background: v1 ? "#A89355" : "linear-gradient(90deg,#7dd3fc,#c4b5fd)" }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

/* ---------- Análise visual do V3: rosca, barras e medidor (SVG puro, sem biblioteca) ---------- */
const CORES_STATUS = ["#7dd3fc", "#c4b5fd", "#86efac", "#fca5a5", "#fde68a", "#f0abfc"];

function AnaliseV3({
  faturas,
  pacotes,
  locale,
}: {
  faturas: Visao["faturasEmAberto"];
  pacotes: Array<{ id: string; creditosTotais: number; creditosUsados: number; clienteNome: string }>;
  locale: Locale;
}) {
  const grupos = new Map<string, number>();
  for (const f of faturas) grupos.set(f.status, (grupos.get(f.status) ?? 0) + 1);
  const fatias = [...grupos.entries()];
  const total = faturas.length || 1;
  const raio = 52;
  const circ = 2 * Math.PI * raio;
  let acumulado = 0;

  const clientes = new Map<string, number>();
  for (const f of faturas) clientes.set(f.clienteNome, (clientes.get(f.clienteNome) ?? 0) + Number(f.total || 0));
  const top = [...clientes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxTop = Math.max(1, ...top.map((t) => t[1]));

  const totalCreditos = pacotes.reduce((s, p) => s + p.creditosTotais, 0);
  const usados = pacotes.reduce((s, p) => s + p.creditosUsados, 0);
  const uso = totalCreditos > 0 ? Math.round((usados / totalCreditos) * 100) : 0;
  const arco = Math.PI * 80;

  const rotulo = { it: ["Stato fatture", "Top clienti (aperto)", "Uso pacchetti"], en: ["Invoice status", "Top clients (open)", "Package usage"], pt: ["Status das faturas", "Top clientes (em aberto)", "Uso dos pacotes"] }[locale];

  const vidro = "rounded-3xl border border-white/20 bg-[rgba(15,20,32,0.42)] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.25)] backdrop-blur-[22px]";

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className={vidro}>
        <h3 className="mb-4 text-xs font-bold uppercase tracking-[3px] text-white/70">{rotulo[0]}</h3>
        <div className="flex items-center gap-5">
          <svg viewBox="0 0 140 140" className="size-36 shrink-0 -rotate-90">
            <circle cx="70" cy="70" r={raio} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="18" />
            {fatias.map(([status, qtd], i) => {
              const tamanho = (qtd / total) * circ;
              const deslocamento = -acumulado;
              acumulado += tamanho;
              return (
                <circle
                  key={status}
                  cx="70"
                  cy="70"
                  r={raio}
                  fill="none"
                  stroke={CORES_STATUS[i % CORES_STATUS.length]}
                  strokeWidth="18"
                  strokeDasharray={`${tamanho} ${circ - tamanho}`}
                  strokeDashoffset={deslocamento}
                  strokeLinecap="butt"
                />
              );
            })}
            <text x="70" y="76" textAnchor="middle" className="rotate-90 fill-white text-[22px] font-semibold" style={{ transformOrigin: "70px 70px" }}>
              {faturas.length}
            </text>
          </svg>
          <ul className="space-y-2 text-xs text-white/80">
            {fatias.map(([status, qtd], i) => (
              <li key={status} className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: CORES_STATUS[i % CORES_STATUS.length] }} />
                <span className="capitalize">{status}</span>
                <span className="ml-auto pl-3 font-semibold text-white">{qtd}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={vidro}>
        <h3 className="mb-4 text-xs font-bold uppercase tracking-[3px] text-white/70">{rotulo[1]}</h3>
        <div className="space-y-3">
          {top.length === 0 && <p className="text-sm text-white/50">—</p>}
          {top.map(([nome, valor]) => (
            <div key={nome}>
              <div className="flex justify-between text-xs text-white/80">
                <span className="truncate pr-2">{nome}</span>
                <span className="font-semibold text-white tabular-nums">{valor.toLocaleString(locale === "en" ? "en-CH" : locale === "it" ? "it-CH" : "pt-BR", { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-sky-300 to-violet-300" style={{ width: `${(valor / maxTop) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={vidro}>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-[3px] text-white/70">{rotulo[2]}</h3>
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 200 120" className="w-full max-w-[220px]">
            <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="14" strokeLinecap="round" />
            <path
              d="M 20 100 A 80 80 0 0 1 180 100"
              fill="none"
              stroke="url(#gradUso)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={`${(uso / 100) * arco} ${arco}`}
            />
            <defs>
              <linearGradient id="gradUso" x1="0" x2="1">
                <stop offset="0%" stopColor="#7dd3fc" />
                <stop offset="100%" stopColor="#c4b5fd" />
              </linearGradient>
            </defs>
            <text x="100" y="92" textAnchor="middle" className="fill-white text-[30px] font-semibold">{uso}%</text>
          </svg>
          <p className="mt-1 text-xs text-white/60 tabular-nums">
            {usados} / {totalCreditos}
          </p>
        </div>
      </section>
    </div>
  );
}
