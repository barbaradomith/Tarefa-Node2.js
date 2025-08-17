import "dotenv/config";
import { buildApp } from "./app";

const app = buildApp();
const port = Number(process.env.PORT) || 3000;

app.listen({ port }).then(() => {
  console.log(`HTTP server running on http://localhost:${port}`);
});
