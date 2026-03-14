export interface GitHubRepo {
  name: string;
  full_name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  pushed_at: string; // ISO date string of last push
  html_url: string;
}

export interface OWASPProject {
  name: string;       // Display name
  owner: string;      // GitHub org/user
  repo: string;       // GitHub repo name
}

export interface ProjectMetrics extends GitHubRepo {
  displayName: string;
  pulseScore: number;
  lastCommitDate: Date;
}
