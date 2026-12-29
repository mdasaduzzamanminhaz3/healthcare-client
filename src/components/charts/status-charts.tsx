"use client";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { titleCase } from "@/lib/utils";

const COLORS = ["#1d4ed8", "#f97316", "#7c3aed", "#0284c7", "#dc2626", "#64748b", "#059669", "#d97706"];

type StatusData = Record<string, number> | { status: string; count: number }[];
function toRows(data: StatusData) {
  if (Array.isArray(data)) return data.map((r) => ({ name: titleCase(r.status), value: Number(r.count) || 0 }));
  return Object.entries(data ?? {}).map(([name, value]) => ({ name: titleCase(name), value }));
}

export function StatusBarChart({ data }: { data: StatusData }) {
  const rows = toRows(data);
  if (!rows.length) return <p className="py-8 text-center text-sm text-slate-400">No data yet</p>;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={rows} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} interval={0} angle={-18} textAnchor="end" height={48} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
        <Tooltip />
        <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={54} isAnimationActive={false}>
          {rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatusPieChart({ data }: { data: StatusData }) {
  const rows = toRows(data).filter((r) => r.value > 0);
  if (!rows.length) return <p className="py-8 text-center text-sm text-slate-400">No data yet</p>;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie data={rows} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}
          label={false} labelLine={false} isAnimationActive={false}>
          {rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip /><Legend wrapperStyle={{fontSize:12}} />
      </PieChart>
    </ResponsiveContainer>
  );
}
