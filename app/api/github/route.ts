import { NextResponse } from "next/server";
import { OWASPProject, GitHubRepo } from "@/types/project";

const OWASP_PROJECTS: OWASPProject[] = [
  { name: "OWASP ZAP",               owner: "zaproxy",       repo: "zaproxy" },
  { name: "OWASP Juice Shop",         owner: "juice-shop",    repo: "juice-shop" },
  { name: "OWASP Amass",             owner: "owasp-amass",   repo: "amass" },
  { name: "OWASP Dependency-Check",  owner: "jeremylong",    repo: "DependencyCheck" },
];

async function fetchRepo(owner: string, repo: string): Promise<GitHubRepo> {
  const headers: HeadersInit = {
    Accept: "application/vnd.github.v3+json",
  };

  // Optional: use GITHUB_TOKEN env var to avoid rate limits
  if (process.env.GITHUB_TOKEN) {
    headers["Authorization"] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers,
    next: { revalidate: 3600 }, // Cache for 1 hour (ISR)
  });

  if (!res.ok) {
    throw new Error(`GitHub API error ${res.status} for ${owner}/${repo}`);
  }

  return res.json();
}

export async function GET() {
  try {
    const results = await Promise.allSettled(
      OWASP_PROJECTS.map(async (project) => {
        const data = await fetchRepo(project.owner, project.repo);
        return { ...data, displayName: project.name };
      })
    );

    const repos = results
      .filter((r): r is PromiseFulfilledResult<GitHubRepo & { displayName: string }> =>
        r.status === "fulfilled"
      )
      .map((r) => r.value);

    return NextResponse.json({ repos });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch GitHub data." },
      { status: 500 }
    );
  }
}
