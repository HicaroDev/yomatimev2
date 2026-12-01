"use client";

import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";

export type FaturaLinha = {
  id: string;
  numero: string;
  clienteNome: string;
  status: string;
  emitidaEm: string;
  total: number;
};

const ROTULOS = {
  it: { mes: "Mese", todos: "Tutti i mesi", pdf: "Esporta PDF", expandir: "Espandi tutto", recolher: "Comprimi tutto", exportar: "Esporta Excel", cliente: "Cliente", fattura: "Fattura", status: "Stato", totale: "Totale", fatture: "fatture" },
  en: { mes: "Month", todos: "All months", pdf: "Export PDF", expandir: "Expand all", recolher: "Collapse all", exportar: "Export Excel", cliente: "Client", fattura: "Invoice", status: "Status", totale: "Total", fatture: "invoices" },
  pt: { mes: "Mês", todos: "Todos os meses", pdf: "Exportar PDF", expandir: "Expandir tudo", recolher: "Recolher tudo", exportar: "Exportar Excel", cliente: "Cliente", fattura: "Fatura", status: "Status", totale: "Total", fatture: "faturas" },
} as const;

export default function FaturasPorCliente({ faturas, locale }: { faturas: FaturaLinha[]; locale: keyof typeof ROTULOS }) {
  const r = ROTULOS[locale];
  const meses = useMemo(() => [...new Set(faturas.map((f) => f.emitidaEm.slice(0, 7)))], [faturas]);
  const [mesSel, setMesSel] = useState<string>("");
  const visiveis = useMemo(() => (mesSel ? faturas.filter((f) => f.emitidaEm.slice(0, 7) === mesSel) : faturas), [faturas, mesSel]);

  const grupos = useMemo(() => {
    const mapa = new Map<string, FaturaLinha[]>();
    for (const f of visiveis) mapa.set(f.clienteNome, [...(mapa.get(f.clienteNome) ?? []), f]);
    return [...mapa.entries()]
      .map(([nome, itens]) => ({ nome, itens, total: itens.reduce((s, i) => s + i.total, 0) }))
      .sort((a, b) => b.total - a.total);
  }, [visiveis]);

  const [abertos, setAbertos] = useState<Set<string>>(new Set());
  const todosAbertos = grupos.length > 0 && abertos.size === grupos.length;
  const alternar = (nome: string) =>
    setAbertos((s) => {
      const n = new Set(s);
      if (n.has(nome)) n.delete(nome);
      else n.add(nome);
      return n;
    });

  function exportar() {
    const linhas = visiveis.map((f) => ({
      [r.cliente]: f.clienteNome.toLocaleUpperCase("pt-BR"),
      [r.fattura]: f.numero,
      [r.status]: f.status,
      Data: f.emitidaEm,
      [r.totale]: f.total,
    }));
    const planilha = XLSX.utils.json_to_sheet(linhas);
    const livro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(livro, planilha, "YomaDesk");
    XLSX.writeFile(livro, "yomadesk-faturas.xlsx");
  }

  function exportarPdf() {
    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(14);
    doc.text("YomaDesk", 14, 16);
    doc.setFontSize(9);
    let y = 26;
    doc.text([r.cliente, r.fattura, r.status, r.totale].join("   |   "), 14, y);
    y += 6;
    for (const f of visiveis) {
      doc.text([f.clienteNome.toLocaleUpperCase("pt-BR"), f.numero, f.status, f.emitidaEm, f.total.toFixed(2)].join("   |   "), 14, y);
      y += 6;
      if (y > 190) {
        doc.addPage();
        y = 16;
      }
    }
    doc.save("yomadesk-faturas.pdf");
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={mesSel}
            onChange={(e) => setMesSel(e.target.value)}
            aria-label={r.mes}
            className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-[#1e2d44]"
          >
            <option value="">{r.todos}</option>
            {meses.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setAbertos(todosAbertos ? new Set() : new Set(grupos.map((g) => g.nome)))}
            className="rounded-md border border-[#1e2d44]/20 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#1e2d44] hover:bg-[#1e2d44]/5"
          >
            {todosAbertos ? `▴ ${r.recolher}` : `▾ ${r.expandir}`}
          </button>
        </div>
        <div className="flex gap-2">
        <button
          type="button"
          onClick={exportarPdf}
          className="rounded-md border border-[#1e2d44] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#1e2d44] hover:bg-[#1e2d44]/5"
        >
          {r.pdf}
        </button>
        <button
          type="button"
          onClick={exportar}
          className="rounded-md bg-[#1e2d44] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1e2d44]/90"
        >
          {r.exportar}
        </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#1e2d44] text-white">
              <th className="px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wider">{r.cliente}</th>
              <th className="px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wider">{r.status}</th>
              <th className="px-3 py-2 text-right text-[11px] font-bold uppercase tracking-wider">{r.totale}</th>
            </tr>
          </thead>
          <tbody>
            {grupos.map((g) => {
              const aberto = abertos.has(g.nome);
              return (
                <FragmentoGrupo key={g.nome}>
                  <tr className="cursor-pointer border-t border-slate-200 bg-white font-semibold text-[#1e2d44] hover:bg-slate-50" onClick={() => alternar(g.nome)}>
                    <td className="px-3 py-2.5">
                      <span className="mr-2 text-[#A89355]">{aberto ? "▾" : "▸"}</span>
                      {g.nome.toLocaleUpperCase("pt-BR")}
                      <span className="ml-2 text-xs font-normal text-slate-500">{g.itens.length} {r.fatture}</span>
                    </td>
                    <td />
                    <td className="px-3 py-2.5 text-right tabular-nums">{g.total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</td>
                  </tr>
                  {aberto &&
                    g.itens.map((f) => (
                      <tr key={f.id} className="border-t border-slate-100 bg-slate-50/60 text-[#1e2d44]">
                        <td className="px-3 py-2 pl-9 text-slate-600">{f.numero}</td>
                        <td className="px-3 py-2 text-xs uppercase text-slate-500">{f.status}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{f.total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                </FragmentoGrupo>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FragmentoGrupo({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
