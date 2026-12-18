# Kudos

A small site where members of the Code & Coffee meetup post their wins.

Every page is built. Its data is sample data until you connect Kudos to your
own Postgres database and write its queries in SQL.

## Run it

```bash
npm install
npm run dev
```

Then open [localhost:3000](http://localhost:3000).

## Where you work

- `lib/data.ts`: the functions every page gets its data from. You write their
  queries here.
- `.env.local`: you make this file, with one line, `DATABASE_URL=` followed by
  your connection string. Git ignores it, so it never reaches GitHub.

`lib/db.ts` gives you `sql`, which sends a query to your database. The badge at
the bottom of every page says whether Kudos can reach it.

## Each new project

Kudos grows one project at a time. Each project starts by bringing in its new
pages from this repository, which your copy calls `upstream`. Save your work
first, then pull the project's checkpoint, like this one for the second project:

```bash
git add -A
git commit -m "Before the next project"
git pull --no-rebase --no-edit upstream checkpoint-2
npm install
```

Two habits keep the pulls clean. Leave the `ends here` line at the bottom of
`lib/data.ts` last, with your code above it. And let Prettier use this
repository's `.prettierrc` if your editor formats files when you save.

The pull adds new pages and new functions to the end of `lib/data.ts`. It never
changes a function you've written.

## Scripts

- `npm run like-race`: fires 50 likes at one post at the same moment, through
  your `likePost()`, and prints what changed.
- `npm run migrate`: runs each `.sql` file in `migrations/` that this database
  hasn't run yet, in the order of their names.

With `LOG_QUERIES=true` in `.env.local`, your terminal prints every query Kudos
sends, and each page's corner counts them.
