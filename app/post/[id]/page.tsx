import PageHeader from "@/components/PageHeader";
import { PostCard } from "@/components/PostList";
import Shell from "@/components/Shell";
import { getPost } from "@/lib/data";

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // Only a whole number that fits Postgres's integer type can be a post's id.
  const postId = Number(id);
  const isId = /^\d+$/.test(id) && postId >= 1 && postId <= 2147483647;
  const post = isId ? await getPost(postId) : null;

  return (
    <Shell>
      <PageHeader title="Post" />
      {post ? <PostCard post={post} /> : <p className="px-5 py-5 text-stone-500">This post doesn&apos;t exist</p>}
    </Shell>
  );
}
