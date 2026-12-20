import { NextResponse } from "next/server";
import { cacheGet, cacheSet } from "@/lib/redis";

export interface GitHubAccountSummary {
  username: string;
  profileUrl: string;
  publicRepos: number | null;
  followers: number | null;
  status: "live" | "snapshot";
}

export interface GitHubPulsePayload {
  username: string;
  profileUrl: string;
  accounts: GitHubAccountSummary[];
  publicRepos: number | null;
  followers: number | null;
  following: number | null;
  recentEvents: Array<{
    id: string;
    repo: string;
    type: string;
    summary: string;
    createdAt: string;
  }>;
  topRepos: Array<{
    name: string;
    owner: string;
    language: string | null;
    description: string | null;
    url: string;
    pushedAt: string;
  }>;
  fetchedAt: string;
  source: "github-live" | "partial-live" | "cached-snapshot";
  cache: "hit" | "miss";
  cacheBackend: "redis" | "memory";
}

export const runtime = "nodejs";

const CACHE_KEY = "github:pulse:combined:v2";
const TTL_SECONDS = 600; // 10 minutes
const DEFAULT_HANDLES = ["ashutoshswain-dev", "ASHU00ASHU"] as const;
const LIVE_CACHE_HEADER = "public, s-maxage=300, stale-while-revalidate=600";
const SNAPSHOT_CACHE_HEADER = "public, s-maxage=60, stale-while-revalidate=300";

function buildFallbackSnapshot(backend: "redis" | "memory"): GitHubPulsePayload {
  return {
    username: "ashutoshswain-dev + ASHU00ASHU",
    profileUrl: "https://github.com/ashutoshswain-dev",
    accounts: [
      {
        username: "ashutoshswain-dev",
        profileUrl: "https://github.com/ashutoshswain-dev",
        publicRepos: null,
        followers: null,
        status: "snapshot",
      },
      {
        username: "ASHU00ASHU",
        profileUrl: "https://github.com/ASHU00ASHU",
        publicRepos: 3,
        followers: null,
        status: "snapshot",
      },
    ],
    publicRepos: null,
    followers: null,
    following: null,
    recentEvents: [
      {
        id: "snap-1",
        repo: "ashutoshswain-dev/tradeos",
        type: "PortfolioRecord",
        summary: "TradeOS — GST billing, inventory, udhaar & RBAC",
        createdAt: new Date().toISOString(),
      },
      {
        id: "snap-2",
        repo: "ashutoshswain-dev/veritas-policy-agent",
        type: "PortfolioRecord",
        summary: "Veritas — Hybrid RRF, fuzzy BM25, 50-case gate, 62 tests",
        createdAt: new Date().toISOString(),
      },
      {
        id: "snap-3",
        repo: "ASHU00ASHU/Malware-Detection-and-Analysis-by-Ashutosh",
        type: "ArchiveRecord",
        summary: "Malware ML — VirusTotal API + PE-header Random Forest",
        createdAt: new Date().toISOString(),
      },
    ],
    topRepos: [
      {
        name: "Malware-Detection-and-Analysis-by-Ashutosh",
        owner: "ASHU00ASHU",
        language: "Python",
        description: "Static VirusTotal API + Random Forest PE malware detection web app",
        url: "https://github.com/ASHU00ASHU/Malware-Detection-and-Analysis-by-Ashutosh",
        pushedAt: "2025-09-06T00:00:00Z",
      },
      {
        name: "Deep-Learning-Prediction-Models-MNIST-CNN-Stock-Forecasting-",
        owner: "ASHU00ASHU",
        language: "Python",
        description: "MNIST CNN (98.85% accuracy), simple NN & ELM forecasting demo",
        url: "https://github.com/ASHU00ASHU/Deep-Learning-Prediction-Models-MNIST-CNN-Stock-Forecasting-",
        pushedAt: "2025-09-06T00:00:00Z",
      },
      {
        name: "weather-project",
        owner: "ASHU00ASHU",
        language: "Kotlin",
        description: "Offline Android weather & navigation tool using phone sensors",
        url: "https://github.com/ASHU00ASHU/weather-project",
        pushedAt: "2025-07-27T09:10:35Z",
      },
    ],
    fetchedAt: new Date().toISOString(),
    source: "cached-snapshot",
    cache: "miss",
    cacheBackend: backend,
  };
}

async function fetchAccount(
  handle: string,
  headers: Record<string, string>,
  signal: AbortSignal
) {
  const [userRes, reposRes, eventsRes] = await Promise.all([
    fetch(`https://api.github.com/users/${handle}`, {
      headers,
      signal,
      next: { revalidate: TTL_SECONDS },
    }),
    fetch(`https://api.github.com/users/${handle}/repos?sort=updated&per_page=6`, {
      headers,
      signal,
      next: { revalidate: TTL_SECONDS },
    }),
    fetch(`https://api.github.com/users/${handle}/events/public?per_page=5`, {
      headers,
      signal,
      next: { revalidate: TTL_SECONDS },
    }),
  ]);

  if (!userRes.ok) {
    throw new Error(`GitHub user fetch for ${handle} returned ${userRes.status}`);
  }

  const userData = (await userRes.json()) as {
    login?: string;
    html_url?: string;
    public_repos?: number;
    followers?: number;
    following?: number;
  };

  const reposData = reposRes.ok
    ? ((await reposRes.json()) as Array<{
        name: string;
        fork?: boolean;
        language: string | null;
        description: string | null;
        html_url: string;
        pushed_at: string;
      }>)
    : [];

  const eventsData = eventsRes.ok
    ? ((await eventsRes.json()) as Array<{
        id: string;
        type: string;
        repo: { name: string };
        created_at: string;
        payload?: {
          commits?: Array<{ message?: string }>;
        };
      }>)
    : [];

  return {
    login: userData.login ?? handle,
    profileUrl: userData.html_url ?? `https://github.com/${handle}`,
    publicRepos: typeof userData.public_repos === "number" ? userData.public_repos : null,
    followers: typeof userData.followers === "number" ? userData.followers : null,
    following: typeof userData.following === "number" ? userData.following : null,
    repos: reposData
      .filter((r) => !r.fork)
      .map((r) => ({
        name: r.name,
        owner: userData.login ?? handle,
        language: r.language,
        description: r.description,
        url: r.html_url,
        pushedAt: r.pushed_at,
      })),
    events: eventsData.map((ev) => {
      const firstCommit = ev.payload?.commits?.[0]?.message;
      const cleanType = ev.type.replace(/Event$/, "");
      const repoShort = ev.repo.name.split("/")[1] ?? ev.repo.name;
      const dateLabel = new Date(ev.created_at).toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      });
      return {
        id: ev.id,
        repo: ev.repo.name,
        type: cleanType,
        summary: firstCommit
          ? firstCommit.split("\n")[0] ?? cleanType
          : `${cleanType} on ${repoShort} · ${dateLabel}`,
        createdAt: ev.created_at,
      };
    }),
  };
}

export async function GET() {
  const cached = await cacheGet(CACHE_KEY);
  if (cached.value) {
    try {
      const parsed = JSON.parse(cached.value) as GitHubPulsePayload;
      return NextResponse.json(
        { ...parsed, cache: "hit", cacheBackend: cached.backend },
        { status: 200, headers: { "Cache-Control": LIVE_CACHE_HEADER } }
      );
    } catch {
      // Ignore malformed cache entry and refetch.
    }
  }

  const primaryHandle = process.env.GITHUB_USERNAME?.trim() || DEFAULT_HANDLES[0];
  const handles = Array.from(new Set([primaryHandle, DEFAULT_HANDLES[1]]));
  const token = process.env.GITHUB_TOKEN?.trim();
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "ashutosh-zero-gravity-studio",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    const settled = await Promise.allSettled(
      handles.map((h) => fetchAccount(h, headers, controller.signal))
    );
    clearTimeout(timer);

    const liveAccounts = settled
      .filter((r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof fetchAccount>>> => r.status === "fulfilled")
      .map((r) => r.value);

    if (liveAccounts.length === 0) {
      const fallback = buildFallbackSnapshot(cached.backend);
      await cacheSet(CACHE_KEY, JSON.stringify(fallback), 120);
      return NextResponse.json(fallback, {
        status: 200,
        headers: { "Cache-Control": SNAPSHOT_CACHE_HEADER },
      });
    }

    const accounts: GitHubAccountSummary[] = handles.map((h, i) => {
      const res = settled[i];
      if (res && res.status === "fulfilled") {
        return {
          username: res.value.login,
          profileUrl: res.value.profileUrl,
          publicRepos: res.value.publicRepos,
          followers: res.value.followers,
          status: "live",
        };
      }
      return {
        username: h,
        profileUrl: `https://github.com/${h}`,
        publicRepos: h === "ASHU00ASHU" ? 3 : null,
        followers: null,
        status: "snapshot",
      };
    });

    const totalRepos = liveAccounts.reduce(
      (sum, a) => sum + (a.publicRepos ?? 0),
      0
    );
    const totalFollowers = liveAccounts.reduce(
      (sum, a) => sum + (a.followers ?? 0),
      0
    );
    const totalFollowing = liveAccounts.reduce(
      (sum, a) => sum + (a.following ?? 0),
      0
    );

    const mergedEvents = liveAccounts
      .flatMap((a) => a.events)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 4);

    const mergedRepos = liveAccounts
      .flatMap((a) => a.repos)
      .sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt))
      .slice(0, 6);

    const fallback = buildFallbackSnapshot(cached.backend);
    const payload: GitHubPulsePayload = {
      username: handles.join(" + "),
      profileUrl: liveAccounts[0]!.profileUrl,
      accounts,
      publicRepos: totalRepos,
      followers: totalFollowers,
      following: totalFollowing,
      recentEvents: mergedEvents.length > 0 ? mergedEvents : fallback.recentEvents,
      topRepos: mergedRepos.length > 0 ? mergedRepos : fallback.topRepos,
      fetchedAt: new Date().toISOString(),
      source: liveAccounts.length === handles.length ? "github-live" : "partial-live",
      cache: "miss",
      cacheBackend: cached.backend,
    };

    const backend = await cacheSet(CACHE_KEY, JSON.stringify(payload), TTL_SECONDS);
    return NextResponse.json(
      { ...payload, cacheBackend: backend },
      { status: 200, headers: { "Cache-Control": LIVE_CACHE_HEADER } }
    );
  } catch {
    clearTimeout(timer);
    const fallback = buildFallbackSnapshot(cached.backend);
    await cacheSet(CACHE_KEY, JSON.stringify(fallback), 120);
    return NextResponse.json(fallback, {
      status: 200,
      headers: { "Cache-Control": SNAPSHOT_CACHE_HEADER },
    });
  }
}
