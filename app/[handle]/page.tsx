import { notFound } from "next/navigation";
import Avatar from "@/components/Avatar";
import PageHeader from "@/components/PageHeader";
import PostList from "@/components/PostList";
import SampleTag from "@/components/SampleTag";
import Shell from "@/components/Shell";
import { PostsBox } from "@/components/SideBox";
import { isSample, plural, valueOf } from "@/components/Value";
import type { User } from "@/lib/types";
import { countPostsBy, getAverageLikes, getLikesTotal, getPostsBy, getTopPostsBy, getUser } from "@/lib/data";

export default async function PersonPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;

  // No such person: show User not found (app/[handle]/not-found.tsx).
  const user: User | null = await getUser(handle);
  if (!user) notFound();

  const posts = await getPostsBy(handle);
  const count = await countPostsBy(handle);
  const likes = await getLikesTotal(handle);
  const average = await getAverageLikes(handle);
  const top = await getTopPostsBy(handle);

  // SUM and AVG give null when there are no posts: no likes, and no average.
  const stats = [
    `@${handle}`,
    plural(valueOf(count) ?? 0, "post", "posts"),
    plural(valueOf(likes) ?? 0, "like", "likes"),
  ];
  const averageLikes = valueOf(average);
  if (averageLikes !== null) stats.push(`${Math.round(averageLikes)} on average`);

  return (
    <Shell aside={<PostsBox title="Top posts" posts={top} empty="No top posts yet" />}>
      <PageHeader title="Profile" />
      <div className="flex items-center gap-4 border-b border-stone-200 px-5 py-5">
        <Avatar handle={handle} size="xl" />
        <div>
          <p className="flex items-center gap-2 text-xl font-bold">
            {user.name ?? handle}
            {user.sample && <SampleTag />}
          </p>
          <p className="flex flex-wrap items-center gap-2 text-stone-500">
            {stats.join(" · ")}
            {[count, likes, average].some(isSample) && <SampleTag />}
          </p>
          {user.bio && <p className="mt-2 break-words text-stone-800">{user.bio}</p>}
        </div>
      </div>
      {posts.length === 0 ? (
        <p className="px-5 py-5 text-stone-500">{handle} hasn&apos;t posted yet</p>
      ) : (
        <PostList posts={posts} />
      )}
    </Shell>
  );
}
