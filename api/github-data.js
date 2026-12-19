import pinnedRepositoryFallback from "../src/data/pinnedRepositories.json" with { type: "json" };

const githubApi = "https://api.github.com";

async function fetchGitHubJson(url, label, headers, fetchImpl) {
  const response = await fetchImpl(url, { headers });
  if (!response.ok) {
    const error = new Error(`GitHub ${label} request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export async function loadGitHubData(token = process.env.GITHUB_TOKEN, fetchImpl = fetch) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "shikhar-portfolio",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const [profile, repositories] = await Promise.all([
    fetchGitHubJson(`${githubApi}/users/shikhar11x`, "profile", headers, fetchImpl),
    Promise.all(
      pinnedRepositoryFallback.map(async (fallback) => {
        const path = new URL(fallback.url).pathname.replace(/^\/+/, "");
        const data = await fetchGitHubJson(
          `${githubApi}/repos/${path}`,
          "repository",
          headers,
          fetchImpl
        );
        if (!data.name || !data.html_url || !Number.isInteger(data.stargazers_count)) {
          throw new Error("GitHub returned incomplete repository details");
        }

        return {
          ...fallback,
          name: data.name,
          description: data.description?.trim() || fallback.description,
          language: data.language || fallback.language,
          stars: data.stargazers_count,
          url: data.html_url,
        };
      })
    ),
  ]);

  if (!profile.avatar_url || !profile.login) {
    throw new Error("GitHub returned incomplete profile details");
  }

  return {
    profile: {
      avatarUrl: profile.avatar_url,
      name: profile.name?.trim() || profile.login,
      login: profile.login,
    },
    repositories,
  };
}
