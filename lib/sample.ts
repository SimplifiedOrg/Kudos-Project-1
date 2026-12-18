// Made-up data the pages show until your queries replace it.
// You don't need to change this file.
import type { Post, PostCount, SampleNumber } from "./types";

export const posts: Post[] = [
  {
    id: 1,
    handle: "you",
    body: "This post is not real. It lives in lib/sample.ts.",
    likes: 0,
    created_at: new Date(),
    sample: true,
  },
  {
    id: 2,
    handle: "you",
    body: "Your database will replace these three posts.",
    likes: 0,
    created_at: new Date(),
    sample: true,
  },
  { id: 3, handle: "you", body: "Hello from the sample data.", likes: 0, created_at: new Date(), sample: true },
];

// A made-up number. The page shows it tagged "sample data".
export function number(value: number): SampleNumber {
  return { sample: true, value };
}

export const counts: PostCount[] = [
  { handle: "you", count: 3, sample: true },
  { handle: "sam", count: 1, sample: true },
];
