// npm run migrate
//
// Runs each .sql file in migrations/, in the order of their names, on the
// database in your .env.local. Each database keeps a list of the files it has
// run, in a table called schema_migrations, so a file runs only once on it.
// A file runs all or nothing: if it fails, nothing in it is kept, it isn't
// listed, and the runner stops.
import { readdir, readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("No DATABASE_URL. Add it to .env.local first.");
  process.exit(1);
}
const sql = postgres(url, { prepare: false, max: 1, onnotice: () => {} });

let ran = 0;
try {
  await sql`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name   text PRIMARY KEY,
      run_at timestamp NOT NULL DEFAULT now()
    )
  `;
  // Supabase flags a table without row level security. Kudos doesn't use it.
  await sql`ALTER TABLE schema_migrations ENABLE ROW LEVEL SECURITY`;

  const done = new Set((await sql`SELECT name FROM schema_migrations`).map((row) => row.name));
  const files = (await readdir("migrations")).filter((name) => name.endsWith(".sql")).sort();

  for (const name of files) {
    if (done.has(name)) {
      console.log(`Skipped ${name}: already run on this database`);
      continue;
    }
    const text = await readFile(`migrations/${name}`, "utf8");
    try {
      await sql.begin(async (sql) => {
        await sql.unsafe(text);
        await sql`INSERT INTO schema_migrations (name) VALUES (${name})`;
      });
    } catch (error) {
      console.log(`Failed ${name}:`);
      console.log(error.message);
      process.exitCode = 1;
      break;
    }
    console.log(`Ran ${name}`);
    ran += 1;
  }
  if (process.exitCode !== 1) console.log(`${ran} ${ran === 1 ? "migration" : "migrations"} ran.`);
} finally {
  await sql.end();
}
