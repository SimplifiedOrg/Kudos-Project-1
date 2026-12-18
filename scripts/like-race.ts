// npm run like-race [post id]
//
// Plays out 50 people pressing ♥ on the same post at the same moment. It picks
// 50 practice members (handles starting with "user") who haven't liked the
// post yet, calls your likePost() for all of them at once, then prints how
// many likes rows the post gained and how far its likes column rose.
import { likePost } from "../lib/data";
import { sql } from "../lib/db";

async function main() {
  const postId = Number(process.argv[2] ?? 1);

  const people = await sql`
    SELECT id FROM users
    WHERE handle LIKE 'user%'
      AND id NOT IN (SELECT user_id FROM likes WHERE post_id = ${postId})
    ORDER BY id
    LIMIT 50
  `;
  const before = await read(postId);

  const results = await Promise.allSettled(people.map((person) => likePost(postId, person.id)));

  const after = await read(postId);
  const change = (from: number, to: number) => `${from} → ${to} (${to - from >= 0 ? "+" : ""}${to - from})`;
  console.log(`${people.length} people liked post ${postId} at once.`);
  console.log(`likes rows: ${change(before.rows, after.rows)}`);
  console.log(`likes column: ${change(before.likes, after.likes)}`);

  const errors = new Set<string>();
  for (const result of results) {
    if (result.status === "rejected") errors.add(String(result.reason?.message ?? result.reason));
    const value = (result.status === "fulfilled" ? result.value : undefined) as unknown as
      { error?: string } | undefined;
    if (value?.error) errors.add(value.error);
  }
  for (const message of errors) console.log(message);
}

async function read(postId: number) {
  const [post] = await sql`SELECT likes FROM posts WHERE id = ${postId}`;
  const [likes] = await sql`SELECT COUNT(*) FROM likes WHERE post_id = ${postId}`;
  return { likes: post?.likes ?? 0, rows: likes.count };
}

main()
  .catch((error) => {
    console.error(error.message ?? error);
    process.exitCode = 1;
  })
  .finally(() => sql.end());
