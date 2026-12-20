import app from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";

await connectDatabase();
app.listen(env.port, () => {
  console.log(`Downbot auth API listening on port ${env.port}`);
});
