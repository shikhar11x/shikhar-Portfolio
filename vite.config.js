import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGitHubData, loadGitHubRepositoryActivity } from "./api/github-data.js";

const root = fileURLToPath(new URL(".", import.meta.url));

function githubApiDevMiddleware(token) {
  return {
    name: "github-api-dev-middleware",
    configureServer(server) {
      server.middlewares.use("/api/github/project", async (request, response) => {
        if (request.method !== "GET") {
          response.setHeader("Allow", "GET");
          response.statusCode = 405;
          response.end(JSON.stringify({ error: "Method not allowed." }));
          return;
        }

        const repository = new URL(request.url, "http://localhost").searchParams.get("repo");
        if (!repository || !/^[A-Za-z0-9._-]+$/.test(repository)) {
          response.setHeader("Content-Type", "application/json");
          response.statusCode = 400;
          response.end(JSON.stringify({ error: "A valid repository name is required." }));
          return;
        }

        try {
          const data = await loadGitHubRepositoryActivity(repository, token);
          response.setHeader("Content-Type", "application/json");
          response.setHeader("Cache-Control", "no-store");
          response.statusCode = 200;
          response.end(JSON.stringify(data));
        } catch (error) {
          console.error(`Could not load GitHub activity for ${repository}.`, error);
          response.setHeader("Content-Type", "application/json");
          response.statusCode = error.status === 403 ? 503 : error.status === 404 ? 404 : 502;
          response.end(JSON.stringify({ error: "GitHub activity is temporarily unavailable." }));
        }
      });

      server.middlewares.use("/api/github", async (request, response) => {
        if (request.method !== "GET") {
          response.setHeader("Allow", "GET");
          response.statusCode = 405;
          response.end(JSON.stringify({ error: "Method not allowed." }));
          return;
        }

        try {
          const data = await loadGitHubData(token);
          response.setHeader("Content-Type", "application/json");
          response.setHeader("Cache-Control", "no-store");
          response.statusCode = 200;
          response.end(JSON.stringify(data));
        } catch (error) {
          console.error("Could not load live GitHub profile data.", error);
          response.setHeader("Content-Type", "application/json");
          response.statusCode = error.status === 403 ? 503 : 502;
          response.end(JSON.stringify({ error: "Live GitHub data is temporarily unavailable." }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, "");

  return {
    plugins: [react(), tailwindcss(), githubApiDevMiddleware(env.GITHUB_TOKEN)],
    build: {
      manifest: true,
      rollupOptions: {
        input: {
          html: resolve(root, "index.html"),
          react: resolve(root, "react.html"),
        },
      },
    },
  };
});
