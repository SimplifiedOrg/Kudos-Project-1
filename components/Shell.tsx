import Link from "next/link";
import Avatar from "@/components/Avatar";
import DbBadge, { readBadge } from "@/components/DbBadge";
import Nav from "@/components/Nav";
import SwitchUser from "@/components/SwitchUser";
import { getUsers } from "@/lib/data";
import { logQueries, pageLoad } from "@/lib/db";
import { canSwitchUser, getMe } from "@/lib/session";

// The frame around every page: the sidebar, the page itself, and the badge
// that says whether Kudos can reach your database. `aside` is an optional
// column on the right.
export default async function Shell({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  const me = await getMe();
  // If the users table can't be read yet, Switch user just lists nobody.
  const users: { id: number; handle: string }[] = canSwitchUser ? await getUsers().catch(() => []) : [];
  const badge = await readBadge();

  // Every page gets its rows before it draws this frame, so by now this page
  // load's queries are all done: the page's, the menu's and the badge's.
  const load = pageLoad();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white md:min-h-[36rem] md:flex-row">
        <aside className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-stone-200 px-5 py-5 md:w-52 md:shrink-0 md:flex-col md:items-start md:justify-start md:gap-10 md:border-b-0 md:border-r md:py-6">
          <Link href="/" className="text-2xl font-bold tracking-tight text-indigo-700 md:text-3xl">
            Kudos
          </Link>
          <Nav me={me.handle} canSignUp={canSwitchUser} />
          <div className="md:mt-auto">
            <Link href={`/${me.handle}`} className="flex items-center gap-2 font-semibold">
              <Avatar handle={me.handle} size="sm" />@{me.handle}
            </Link>
            {canSwitchUser && (
              <div className="mt-1">
                <SwitchUser users={users} me={me.handle} />
              </div>
            )}
          </div>
        </aside>
        <main className="min-w-0 flex-1">
          {children}
          <div className="border-t border-stone-200 px-5 py-6">
            <DbBadge state={badge} />
            <p className="mt-4 inline-block rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-semibold text-white">
              Loaded in {Math.round(load.ms)} ms
              {logQueries && ` · ${load.queries} ${load.queries === 1 ? "query" : "queries"}`}
            </p>
          </div>
        </main>
        {aside && (
          <div className="border-t border-stone-200 px-5 py-6 md:w-72 md:shrink-0 md:border-l md:border-t-0">
            {aside}
          </div>
        )}
      </div>
    </div>
  );
}
