import type { NextConfig } from "next";

// O /api é repassado ao servidor Traccar por src/app/api/[...path]/route.ts (TRACCAR_URL), com a
// sessão do locatário num cookie próprio.
const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      // Só a folha global passa pelo Tailwind; com "*.css" os módulos CSS (*.module.css) viravam
      // globais e perdiam as classes.
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
