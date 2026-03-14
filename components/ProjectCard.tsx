"use client";

import { ProjectMetrics } from "@/types/project";
import { scoreColor, scoreBg } from "@/lib/pulseScore";
import { Star, GitFork, AlertCircle, Clock, ExternalLink } from "lucide-react";

interface Props {
  project: ProjectMetrics;
}

function StatItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-300">
      <span className="text-slate-400">{icon}</span>
      <span className="text-slate-400">{label}</span>
      <span className="font-semibold text-slate-100 ml-auto">{value}</span>
    </div>
  );
}

export default function ProjectCard({ project }: Props) {
  const daysSince = Math.floor(
    (Date.now() - project.lastCommitDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  const lastCommitLabel =
    daysSince === 0 ? "Today" : daysSince === 1 ? "Yesterday" : `${daysSince}d ago`;

  const scoreTextColor = scoreColor(project.pulseScore);
  const scoreBgColor = scoreBg(project.pulseScore);

  return (
    <div className="relative flex flex-col gap-4 rounded-2xl border border-slate-700/60 bg-slate-800/50 backdrop-blur-sm p-5 shadow-lg hover:border-indigo-500/40 hover:shadow-indigo-500/10 hover:shadow-xl transition-all duration-300 group">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
            {project.displayName}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
            {project.description ?? "No description available."}
          </p>
        </div>
        <a
          href={project.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-slate-500 hover:text-indigo-400 transition-colors"
          title="View on GitHub"
        >
          <ExternalLink size={16} />
        </a>
      </div>

      {/* Stats */}
      <div className="flex flex-col gap-2.5">
        <StatItem
          icon={<Star size={14} />}
          label="Stars"
          value={project.stargazers_count.toLocaleString()}
        />
        <StatItem
          icon={<GitFork size={14} />}
          label="Forks"
          value={project.forks_count.toLocaleString()}
        />
        <StatItem
          icon={<AlertCircle size={14} />}
          label="Open Issues"
          value={project.open_issues_count.toLocaleString()}
        />
        <StatItem
          icon={<Clock size={14} />}
          label="Last Commit"
          value={lastCommitLabel}
        />
      </div>

      {/* Pulse Score Badge */}
      <div
        className={`flex items-center justify-between rounded-xl border px-4 py-2.5 ${scoreBgColor}`}
      >
        <span className="text-xs font-semibold tracking-widest uppercase text-slate-400">
          Pulse Score
        </span>
        <span className={`text-2xl font-black tabular-nums ${scoreTextColor}`}>
          {project.pulseScore}
          <span className="text-sm font-normal text-slate-500">/100</span>
        </span>
      </div>
    </div>
  );
}
