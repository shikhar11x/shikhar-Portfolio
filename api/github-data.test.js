import assert from "node:assert/strict";
import { test } from "node:test";
import { loadGitHubRepositoryActivity } from "./github-data.js";

test("loads stars and the three most recent commits for an owner's repository", async () => {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(url);
    if (url.endsWith("/commits?per_page=1")) {
      return {
        ok: true,
        headers: {
          get: () => '<https://api.github.com/repos/shikhar11x/Coinly/commits?per_page=1&page=4>; rel="last"',
        },
        json: async () => [{ sha: "1".repeat(40) }],
      };
    }
    if (url.endsWith("/commits?per_page=3")) {
      return {
        ok: true,
        headers: { get: () => null },
        json: async () =>
          Array.from({ length: 4 }, (_, index) => ({
            html_url: `https://github.com/shikhar11x/Coinly/commit/${index}`,
            sha: `${index}`.repeat(40),
            commit: {
              message: `Commit ${index}\nLong description`,
              author: { date: "2026-01-01T00:00:00Z" },
            },
          })),
      };
    }

    return { ok: true, json: async () => ({ stargazers_count: 7 }) };
  };

  const result = await loadGitHubRepositoryActivity("Coinly", null, fetchImpl);

  assert.equal(result.stars, 7);
  assert.equal(result.commitCount, 4);
  assert.equal(result.commits.length, 3);
  assert.equal(result.commits[0].message, "Commit 0");
  assert.equal(result.commits[0].sha, "0000000");
  assert.ok(calls.every((url) => url.includes("/repos/shikhar11x/Coinly")));
});

test("rejects malformed repository names without making a GitHub request", async () => {
  let called = false;
  await assert.rejects(
    loadGitHubRepositoryActivity("someone/repo", null, async () => {
      called = true;
    }),
    { status: 400 }
  );
  assert.equal(called, false);
});

test("reports zero commits for an empty repository", async () => {
  const fetchImpl = async (url) => {
    if (url.endsWith("/commits?per_page=1") || url.endsWith("/commits?per_page=3")) {
      return { ok: false, status: 409 };
    }
    return { ok: true, json: async () => ({ stargazers_count: 0 }) };
  };

  const result = await loadGitHubRepositoryActivity("empty-repo", null, fetchImpl);
  assert.equal(result.commitCount, 0);
  assert.deepEqual(result.commits, []);
});
