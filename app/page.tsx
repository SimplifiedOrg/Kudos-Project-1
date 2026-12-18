import Chips from "@/components/Chips";
import PageHeader from "@/components/PageHeader";
import PostList from "@/components/PostList";
import Shell from "@/components/Shell";
import { MembersBox, PostsBox } from "@/components/SideBox";
import { getPopular, getPostCounts, getPosts, getPostsFrom } from "@/lib/data";

export default async function FeedPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  // ?from=ada,fay becomes ["ada", "fay"]. Without it, `from` is undefined.
  const { from: fromText } = await searchParams;
  const from = fromText ? fromText.split(",").filter((handle) => handle !== "") : undefined;

  const posts = from ? await getPostsFrom(from) : await getPosts();
  const popular = await getPopular();
  const counts = await getPostCounts();

  return (
    <Shell
      aside={
        <>
          <PostsBox title="Popular" posts={popular} empty="No popular posts yet" />
          <MembersBox counts={counts} />
        </>
      }
    >
      <PageHeader title="Home" />
      <Chips counts={counts} from={from ?? []} />
      {posts.length === 0 ? <p className="px-5 py-5 text-stone-500">No posts yet</p> : <PostList posts={posts} />}
    </Shell>
  );
}
