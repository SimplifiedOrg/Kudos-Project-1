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

function connect(): Sql {
  try {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("No DATABASE_URL. Add it to .env.local, then restart npm run dev.");
    }
    return postgres(url, {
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
    }) as unknown as Sql;
  } catch (error) {
    // A missing or broken connection string fails each query, not the whole app.
    const fail = (() => Promise.reject(error)) as unknown as Sql;
    fail.begin = () => Promise.reject(error);
    fail.end = async () => {};
    return fail;
  }
}

// Made once and reused, so saving a file in `npm run dev` doesn't open new connections.
const globalForDb = globalThis as unknown as { sql?: Sql };
export const sql = (globalForDb.sql ??= connect());
