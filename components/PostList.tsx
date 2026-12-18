import Link from "next/link";
import Avatar from "@/components/Avatar";
import DeleteButton from "@/components/DeleteButton";
import LikeButton from "@/components/LikeButton";
import SampleTag from "@/components/SampleTag";
import { isSample, valueOf } from "@/components/Value";
import { getMe } from "@/lib/session";
import type { Post } from "@/lib/types";

// Dates show in UTC, the way Postgres saves them, so everyone sees the same day.
const formatDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

// "today" for posts made today, otherwise a short date like "Nov 1".
export function when(date: Date) {
  return date.toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10) ? "today" : formatDate.format(date);
}

// Delete shows only on the signed-in member's own posts.
async function OwnerDelete({ post }: { post: Post }) {
  const me = await getMe();
  return post.handle === me.handle ? <DeleteButton id={post.id} /> : null;
}

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="flex gap-4 px-5 py-5">
      <Link href={`/${post.handle}`}>
        <Avatar handle={post.handle} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <Link href={`/${post.handle}`} className="font-bold hover:underline md:text-lg">
            @{post.handle}
          </Link>
          <span className="text-stone-400">· {when(post.created_at)}</span>
          {post.sample && (
            <span className="ml-1">
              <SampleTag />
            </span>
          )}
        </div>
        <Link href={`/post/${post.id}`} className="mt-1 block break-words text-stone-800 md:text-lg">
          {post.body}
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-stone-500">
          <LikeButton postId={post.id} likes={post.likes} />
          {post.comments !== undefined && (
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true">💬</span>
              {valueOf(post.comments)}
              {isSample(post.comments) && <SampleTag />}
            </span>
          )}
          <OwnerDelete post={post} />
        </div>
      </div>
    </article>
  );
}

export default function PostList({ posts }: { posts: Post[] }) {
  return (
    <div className="divide-y divide-stone-200">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
