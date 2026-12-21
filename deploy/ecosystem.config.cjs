// pm2 konfiguratsiyasi: backend (Express) va frontend (Next.js).
// Ishga tushirish: pm2 startOrReload deploy/ecosystem.config.cjs
const path = require("path");

const root = path.resolve(__dirname, "..");

module.exports = {
  apps: [
    {
      name: "ebazar-api",
      cwd: path.join(root, "backend"),
      script: "src/index.js",
      env: {
        NODE_ENV: "production",
        PORT: 4000,
      },
      max_memory_restart: "500M",
    },
    {
      name: "ebazar-web",
      cwd: path.join(root, "frontend"),
      script: "npm",
      args: "start -- -p 3000",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      max_memory_restart: "700M",
    },
  ],
};
