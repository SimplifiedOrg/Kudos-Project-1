// You don't need to change this file.
//
// `sql` sends a query to your database. Write the query between backticks:
//
//   const rows = await sql`SELECT handle FROM posts`;
//
// Awaited, it gives a list with one object per row: [{ handle: "ada" }, …].
// A `${value}` inside the query is sent to Postgres as a value, so it takes
// no quotes. If Postgres refuses the query, `await` throws its error.
import "server-only";
import postgres from "postgres";
import { cache } from "react";

// What a query gives back: its rows, plus how many rows a write changed.
type Rows = any[] & { count: number };
// What sql(list) gives back: a list to put after IN, like IN ${sql(handles)}.
type List = { readonly __list: true };

export type Sql = {
  (query: TemplateStringsArray, ...values: unknown[]): Promise<Rows>;
  (list: readonly (string | number)[]): List;
  begin<T>(work: (sql: Sql) => Promise<T>): Promise<T>;
  end(): Promise<void>;
};

// The time this page's queries took, for the "Loaded in" corner. React keeps
// one per page load, so two people loading pages at once don't mix theirs up.
export const pageLoad = cache(() => ({ ms: 0, queries: 0 }));

// Switched on by LOG_QUERIES=true in .env.local. Restart npm run dev after changing it.
export const logQueries = process.env.LOG_QUERIES === "true";

function connect(): Sql {
  try {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("No DATABASE_URL. Add it to .env.local, then restart npm run dev.");
    }
    const db = postgres(url, {
      // The Transaction pooler, which Vercel uses, can't keep prepared statements.
      prepare: false,
      // Skip the helper's own query for array types, which Kudos doesn't use.
      fetch_types: false,
      max: 3,
      idle_timeout: 20,
      types: {
        // COUNT and SUM give a bigint and AVG a numeric. Read both as numbers.
        bigint: { to: 20, from: [20], serialize: String, parse: Number },
        numeric: { to: 1700, from: [1700], serialize: String, parse: Number },
        // Postgres saves `now()` in UTC, so read a timestamp as UTC.
        timestamp: {
          to: 1114,
          from: [1114],
          serialize: (date: Date) => date.toISOString(),
          parse: (text: string) => new Date(text.replace(" ", "T") + "Z"),
        },
      },
      // With LOG_QUERIES=true in .env.local, print each query as it's sent:
      //   query: SELECT COUNT(*) FROM comments WHERE post_id = $1 [20]
      debug: logQueries
        ? (_connection: number, query: string, values: unknown[]) =>
            console.log(`query: ${query.replace(/\s+/g, " ").trim()} ${JSON.stringify(values)}`)
        : undefined,
    });
    return timed(db);
  } catch (error) {
    // A missing or broken connection string fails each query, not the whole app.
    const fail = (() => Promise.reject(error)) as unknown as Sql;
    fail.begin = () => Promise.reject(error);
    fail.end = async () => {};
    return fail;
  }
}

// Wraps the helper so each query adds its time to this page load's total.
// Lists (sql(handles)) and transactions (sql.begin) pass straight through.
function timed(db: postgres.Sql): Sql {
  const run = (first: TemplateStringsArray | readonly (string | number)[], ...values: unknown[]) => {
    if (!("raw" in first)) return db(first as (string | number)[]);
    const load = pageLoad();
    // Where your code sent the query, so an error points at your line, not this file.
    const site: { stack?: string } = {};
    Error.captureStackTrace(site, run);
    const started = performance.now();
    const done = () => {
      load.ms += performance.now() - started;
      load.queries += 1;
    };
    return db(first, ...(values as never[])).then(
      (rows) => {
        done();
        return rows;
      },
      (error) => {
        done();
        if (error instanceof Error && site.stack) {
          const stack = `${error.name}: ${error.message}${site.stack.slice(site.stack.indexOf("\n"))}`;
          Object.defineProperty(error, "stack", { value: stack, configurable: true });
        }
        throw error;
      },
    );
  };
  return Object.assign(run, {
    begin: (work: (sql: Sql) => Promise<unknown>) => db.begin((tx) => work(tx as unknown as Sql)),
    end: () => db.end(),
  }) as unknown as Sql;
}

// Made once and reused, so saving a file in `npm run dev` doesn't open new connections.
const globalForDb = globalThis as unknown as { sql?: Sql };
export const sql = (globalForDb.sql ??= connect());
