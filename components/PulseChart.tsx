"use client";

import { ProjectMetrics } from "@/types/project";
import { scoreColor } from "@/lib/pulseScore";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface Props {
  projects: ProjectMetrics[];
}

const SCORE_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#14b8a6"];

interface TooltipPayload {
  value: number;
  name: string;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 shadow-xl text-sm">
        <p className="font-bold text-white mb-1">{label}</p>
        <p className="text-indigo-300">
          Pulse Score:{" "}
          <span className="font-black text-white">{payload[0].value}</span>
          <span className="text-slate-400">/100</span>
        </p>
      </div>
    );
  }
  return null;
}

export default function PulseChart({ projects }: Props) {
  const data = projects.map((p) => ({
    name: p.displayName,
    score: p.pulseScore,
  }));

  return (
    <div className="rounded-2xl border border-slate-700/60 bg-slate-800/50 backdrop-blur-sm p-6 shadow-lg">
      <h2 className="text-lg font-semibold text-white mb-1">
        OWASP Project Health Overview
      </h2>

      <p className="text-sm text-slate-400 mb-6">
        This chart compares activity levels across selected OWASP projects based on
        GitHub repository data. The Pulse Score combines indicators such as stars,
        forks, issue backlog, and recent commit activity to provide a rough estimate
        of project health.
      </p>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(99,102,241,0.08)" }} />
          <Bar dataKey="score" radius={[8, 8, 0, 0]}>
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={SCORE_COLORS[index % SCORE_COLORS.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
