"use client";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { titleCase } from "@/lib/utils";

const COLORS = ["#0f766e", "#0284c7", "#d97706", "#7c3aed", "#dc2626", "#64748b", "#059669", "#ea580c"];

export function StatusBarChart({ data }: { data: Record<string, number> }) {
  const rows = Object.entries(data ?? {}).map(([name, value]) => ({ name: titleCase(name), value }));
  if (!rows.length) return <p className="py-8 text-center text-sm text-slate-400">No data yet</p>;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={rows} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} interval={0} angle={-18} textAnchor="end" height={48} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
        <Tooltip />
        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
          {rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatusPieChart({ data }: { data: Record<string, number> }) {
  const rows = Object.entries(data ?? {}).filter(([, v]) => v > 0).map(([name, value]) => ({ name: titleCase(name), value }));
  if (!rows.length) return <p className="py-8 text-center text-sm text-slate-400">No data yet</p>;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie data={rows} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}
          label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
          {rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}
