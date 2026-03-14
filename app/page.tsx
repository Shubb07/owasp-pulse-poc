import { Suspense } from "react";
import { calculatePulseScore } from "@/lib/pulseScore";
import { GitHubRepo, ProjectMetrics } from "@/types/project";
import ProjectCard from "@/components/ProjectCard";
import PulseChart from "@/components/PulseChart";
import { Activity, Github, Zap } from "lucide-react";

async function fetchProjects(): Promise<ProjectMetrics[]> {
  // Use absolute URL for server-side fetch in Next.js
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

  const res = await fetch(`${baseUrl}/api/github`, {
    next: { revalidate: 3600 },
  });

  if (!res.ok) throw new Error("Failed to load GitHub data");

  const { repos } = (await res.json()) as {
    repos: (GitHubRepo & { displayName: string })[];
  };

  return repos.map((r) => {
    const lastCommitDate = new Date(r.pushed_at);
    return {
      ...r,
      lastCommitDate,
      pulseScore: calculatePulseScore(
        r.stargazers_count,
        r.forks_count,
        r.open_issues_count,
        lastCommitDate
      ),
    };
  });
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-64 rounded-2xl bg-slate-800/50 border border-slate-700/60 animate-pulse"
        />
      ))}
    </div>
  );
}

async function Dashboard() {
  let projects: ProjectMetrics[];

  try {
    projects = await fetchProjects();
  } catch {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-300">
        <p className="font-semibold mb-1">⚠ Failed to load GitHub data</p>
        <p className="text-sm text-red-400">
          The GitHub API rate limit may have been hit. Add a{" "}
          <code className="font-mono text-xs bg-slate-800 px-1.5 py-0.5 rounded">
            GITHUB_TOKEN
          </code>{" "}
          to your <code className="font-mono text-xs bg-slate-800 px-1.5 py-0.5 rounded">.env.local</code> to increase limits.
        </p>
      </div>
    );
  }

  const avgScore = Math.round(
    projects.reduce((s, p) => s + p.pulseScore, 0) / projects.length
  );
  const topProject = projects.reduce((a, b) =>
    a.pulseScore > b.pulseScore ? a : b
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Projects Tracked",
            value: projects.length,
            sub: "OWASP repos",
            icon: <Activity size={18} className="text-indigo-400" />,
          },
          {
            label: "Avg Pulse Score",
            value: `${avgScore}/100`,
            sub: "across all projects",
            icon: <Zap size={18} className="text-yellow-400" />,
          },
          {
            label: "Top Project",
            value: topProject.displayName.replace("OWASP ", ""),
            sub: `score: ${topProject.pulseScore}`,
            icon: <Github size={18} className="text-emerald-400" />,
          },
          {
            label: "Total Stars",
            value: projects
              .reduce((s, p) => s + p.stargazers_count, 0)
              .toLocaleString(),
            sub: "combined community",
            icon: <span className="text-orange-400 text-lg">★</span>,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-700/60 bg-slate-800/50 p-4 flex flex-col gap-1"
          >
            <div className="flex items-center gap-2 text-xs text-slate-400 uppercase tracking-wider font-semibold">
              {stat.icon}
              {stat.label}
            </div>
            <p className="text-xl font-black text-white mt-1">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <PulseChart projects={projects} />
      {/* Score Explanation */}
      <div className="rounded-2xl border border-slate-700/60 bg-slate-800/50 p-6">
        <h3 className="text-white font-semibold mb-2">
          How Pulse Score works
        </h3>

        <p className="text-sm text-slate-400">
          The Pulse Score is derived from several GitHub activity indicators:
        </p>

        <ul className="text-sm text-slate-400 mt-2 list-disc ml-5">
          <li>Stars and forks estimate community adoption</li>
          <li>Recent commits measure development activity</li>
          <li>Open issues reflect maintenance workload</li>
        </ul>

        <p className="text-xs text-slate-500 mt-3">
          The score ranges from 0–100 and is intended only as an exploratory metric.
        </p>
      </div>

      {/* Project Cards */}
      <div>
        <h2 className="text-lg font-bold text-slate-200 mb-4">Project Detail</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {projects
            .sort((a, b) => b.pulseScore - a.pulseScore)
            .map((p) => (
              <ProjectCard key={p.full_name} project={p} />
            ))}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950">
      {/* Hero / Header */}
      <div className="relative overflow-hidden border-b border-slate-800/80">
        {/* Glow effect */}
        <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-indigo-600/10 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 md:px-8 py-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30">
              <Activity size={20} className="text-indigo-400" />
            </div>
            <span className="text-xs font-semibold tracking-widest uppercase text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
              GSoC Proof-of-Concept
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-3">
            OWASP{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
              Pulse
            </span>
          </h1>
          <p className="text-slate-300 max-w-2xl mt-4">
            A proof-of-concept dashboard exploring how GitHub activity can be used
            to estimate the health of OWASP projects. The Pulse Score combines
            repository popularity, contribution activity, and issue backlog
            to provide a simple health indicator.
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Last updated: {new Date().toLocaleDateString()}
          </p>
          <p className="text-xs text-slate-600 mt-4">
            Data refreshes every hour via Next.js ISR ·{" "}
            <a
              href="https://github.com/zaproxy"
              className="text-indigo-500 hover:text-indigo-300 transition-colors"
            >
              View on GitHub
            </a>
          </p>
        </div>
      </div>
      {/* About Prototype */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="max-w-3xl text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white mb-2">
            About this prototype
          </h2>

          <p>
            OWASP Pulse is a small experiment exploring whether repository
            activity can be used as a rough indicator of project health.
            The dashboard fetches public GitHub data and combines signals
            such as stars, forks, issue backlog, and recent commits.
          </p>

          <p className="mt-2 text-slate-400">
            This scoring model is intentionally simple and intended only
            as a proof-of-concept for evaluating project activity trends.
          </p>
        </div>
      </div>
      {/* Dashboard */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        <Suspense fallback={<LoadingSkeleton />}>
          <Dashboard />
        </Suspense>
      </div>
      <footer className="text-center text-xs text-slate-600 py-10 border-t border-slate-800 mt-10">
        OWASP Pulse – Prototype dashboard built for Google Summer of Code.
        Data sourced from the GitHub REST API.
      </footer>
    </main>
  );
}
