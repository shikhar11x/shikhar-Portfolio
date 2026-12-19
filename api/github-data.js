import pinnedRepositoryFallback from "../src/data/pinnedRepositories.json" with { type: "json" };

const githubApi = "https://api.github.com";

function getGitHubHeaders(token) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "shikhar-portfolio",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function fetchGitHubResponse(url, label, headers, fetchImpl) {
  const response = await fetchImpl(url, { headers });
  if (!response.ok) {
    const error = new Error(`GitHub ${label} request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response;
}

async function fetchGitHubJson(url, label, headers, fetchImpl) {
  const response = await fetchGitHubResponse(url, label, headers, fetchImpl);
  return response.json();
}

async function fetchGitHubCommits(url, headers, fetchImpl) {
  const response = await fetchImpl(url, { headers });
  if (response.status === 409) return [];
  if (!response.ok) {
    const error = new Error(`GitHub commit history request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  const commits = await response.json();
  if (!Array.isArray(commits)) {
    throw new Error("GitHub returned an invalid commit history response");
  }
  return commits;
}

async function fetchGitHubCommitCount(url, headers, fetchImpl) {
  const response = await fetchImpl(url, { headers });
  if (response.status === 409) return 0;
  if (!response.ok) {
    const error = new Error(`GitHub commit count request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  const commits = await response.json();
  if (!Array.isArray(commits)) {
    throw new Error("GitHub returned an invalid commit count response");
  }
  if (commits.length === 0) return 0;

  const lastPageUrl = response.headers?.get("link")?.match(/<([^>]+)>;\s*rel="last"/)?.[1];
  if (!lastPageUrl) return commits.length;

  const count = Number(new URL(lastPageUrl).searchParams.get("page"));
  if (!Number.isInteger(count) || count < 1) {
    throw new Error("GitHub returned an invalid commit count");
  }
  return count;
}

export async function loadGitHubData(token = process.env.GITHUB_TOKEN, fetchImpl = fetch) {
  const headers = getGitHubHeaders(token);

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

export async function loadGitHubRepositoryActivity(
  repository,
  token = process.env.GITHUB_TOKEN,
  fetchImpl = fetch
) {
  if (typeof repository !== "string" || !/^[A-Za-z0-9._-]+$/.test(repository)) {
    const error = new Error("Invalid GitHub repository name");
    error.status = 400;
    throw error;
  }

  const headers = getGitHubHeaders(token);
  const repositoryUrl = `${githubApi}/repos/shikhar11x/${encodeURIComponent(repository)}`;
  const [repositoryData, commits, commitCount] = await Promise.all([
    fetchGitHubJson(repositoryUrl, "repository", headers, fetchImpl),
    fetchGitHubCommits(`${repositoryUrl}/commits?per_page=3`, headers, fetchImpl),
    fetchGitHubCommitCount(`${repositoryUrl}/commits?per_page=1`, headers, fetchImpl),
  ]);

  if (!Number.isInteger(repositoryData.stargazers_count) || !Array.isArray(commits)) {
    throw new Error("GitHub returned incomplete repository activity");
  }

  return {
    stars: repositoryData.stargazers_count,
    commitCount,
    commits: commits.slice(0, 3).map((item) => {
      if (!item.html_url || !item.sha || !item.commit?.message) {
        throw new Error("GitHub returned an incomplete commit");
      }

      return {
        url: item.html_url,
        sha: item.sha.slice(0, 7),
        message: item.commit.message.split("\n", 1)[0],
        date: item.commit.author?.date || item.commit.committer?.date,
      };
    }),
  };
}
