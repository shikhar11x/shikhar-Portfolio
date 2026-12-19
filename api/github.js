import { loadGitHubData } from "./github-data.js";

export default async function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed." });
  }

  try {
    const data = await loadGitHubData();
    response.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return response.status(200).json(data);
  } catch (error) {
    console.error("Could not load live GitHub profile data.", error);
    response.setHeader("Cache-Control", "no-store");
    const status = error.status === 403 ? 503 : 502;
    return response.status(status).json({ error: "Live GitHub data is temporarily unavailable." });
  }
}
