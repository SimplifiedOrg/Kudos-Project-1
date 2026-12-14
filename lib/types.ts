// The shapes of what Kudos shows. You don't need to change this file.

export type Post = {
  id: number;
  handle: string;
  body: string;
  likes: number;
  created_at: Date;
  sample?: boolean; // Only made-up rows have this. Your rows won't.
  comments?: number | SampleNumber; // Only on the feed: how many comments the post has.
};

// One person and how many posts they have, for Members and the buttons above the feed.
export type PostCount = { handle: string; count: number; sample?: boolean };

// A made-up number, tagged so the page can say it's sample data.
export type SampleNumber = { sample: true; value: number };

// A member, for the top of their page.
export type User = { id: number; handle: string; name: string | null; bio?: string | null; sample?: boolean };

// A comment under a post.
export type Comment = { id: number; handle: string; body: string; created_at: Date; sample?: boolean };
