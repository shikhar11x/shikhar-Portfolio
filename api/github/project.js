import { loadGitHubRepositoryActivity } from "../github-data.js";

export default async function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed." });
  }

  const repository = request.query?.repo;
  if (typeof repository !== "string" || !/^[A-Za-z0-9._-]+$/.test(repository)) {
    return response.status(400).json({ error: "A valid repository name is required." });
  }

  try {
    const data = await loadGitHubRepositoryActivity(repository);
    response.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return response.status(200).json(data);
  } catch (error) {
    console.error(`Could not load GitHub activity for ${repository}.`, error);
    response.setHeader("Cache-Control", "no-store");
    const status = error.status === 403 ? 503 : error.status === 404 ? 404 : 502;
    return response.status(status).json({ error: "GitHub activity is temporarily unavailable." });
  }
}
