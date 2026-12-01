"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type PontoEvolucao = { mes: string; quantidade: number; total: number };

export default function GraficoEvolucao({ dados, cor = "#1E2D44", corDestaque = "#A89355", rotuloValor }: {
  dados: PontoEvolucao[];
  cor?: string;
  corDestaque?: string;
  rotuloValor: string;
}) {
  const maior = Math.max(0, ...dados.map((d) => d.total));
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} axisLine={false} width={60} />
          <Tooltip
            cursor={{ fill: "rgba(30,45,68,0.05)" }}
            formatter={(v) => [Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2 }), rotuloValor]}
            contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }}
          />
          <Bar dataKey="total" radius={[6, 6, 0, 0]}>
            {dados.map((d) => (
              <Cell key={d.mes} fill={d.total === maior && maior > 0 ? corDestaque : cor} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
