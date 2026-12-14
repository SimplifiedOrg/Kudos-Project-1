// Every page on Kudos gets its data from the functions in this file.
// Right now they return made-up posts, so the pages show those, each tagged
// "sample data". Your job is to make each function ask your database instead,
// with a query you write in SQL.
//
// Try each query in Supabase's SQL Editor first, then put it in the function.
// Later projects add their functions to the end of this file.
// `postgres` and `getMe` are for later projects.
import postgres from "postgres";
import { sql } from "./db";
import { getMe } from "./session";
import * as sample from "./sample";

// The feed, on /.
// TODO: return every post in your posts table, with its id, handle, body,
// likes and created_at.
export async function getPosts() {
  return sample.posts;
}

// One person's page, like /ada. `handle` is the part after the slash.
// TODO: return only the posts with this handle, with the same five columns.
// Let Postgres pick the rows: don't fetch every post and filter them here.
export async function getPostsBy(handle: string) {
  return sample.posts;
}

// One post's page, like /post/9. `id` is always a whole number.
// TODO: return the one post with this id, as a single object, not a list.
// When no post has this id, return null.
export async function getPost(id: number) {
  return sample.posts[0];
}

// ── Kudos: real posts ends here ──

// ── Kudos: find and count posts ──
// Each function below returns sample data until you write its query.

// The number of posts at the top of a person's page.
// TODO: return how many posts this person has, counted by Postgres.
export async function countPostsBy(handle: string) {
  return sample.number(3);
}

// Search, on /search?q=SQL. `q` is what the member typed.
// TODO: return the posts with q anywhere in their body, in capitals or not,
// newest first.
export async function searchPosts(q: string) {
  return sample.posts;
}

// The Popular box beside the feed.
// TODO: return every post with 150 likes or more, most liked first.
export async function getPopular() {
  return sample.posts;
}

// The Top posts box on a person's page.
// TODO: return this person's posts with 100 likes or more, most liked first.
export async function getTopPostsBy(handle: string) {
  return sample.posts;
}

// The likes on a person's page.
// TODO: return the likes on all of this person's posts, added up by Postgres.
export async function getLikesTotal(handle: string) {
  return sample.number(42);
}

// The average on a person's page.
// TODO: return the average likes of this person's posts, worked out by Postgres.
export async function getAverageLikes(handle: string) {
  return sample.number(14);
}

// The Members box, and the buttons above the feed.
// TODO: return one row for each handle, with how many posts it has, as
// { handle, count }, sorted by handle from a to z.
export async function getPostCounts() {
  return sample.counts;
}

// The feed when buttons above it are pressed, like /?from=ada,fay.
// `handles` is the list of handles pressed, like ["ada", "fay"].
// TODO: return the posts by anyone in the list, newest first.
export async function getPostsFrom(handles: string[]) {
  return sample.posts;
}

// ── Kudos: find and count posts ends here ──

// ── Kudos: people and posts ──

// The Switch user menu in the sidebar lists everyone this returns.
// It's written for you.
export async function getUsers() {
  return sql`
    SELECT id, handle
    FROM users
    ORDER BY id
  `;
}

// The top of a person's page, like /ada.
// TODO: return the person with this handle, as { id, handle, name }.
// When nobody has this handle, return null, and the page says User not found.
export async function getUser(handle: string) {
  return sample.user(handle);
}

// The box at the top of the feed calls this with what you typed.
// TODO: save a post with this body, by the member who's signed in, and
// return { id } with the new post's id.
export async function createPost(body: string) {
  return { error: "Posting isn't set up yet" };
}

// A post's Delete button calls this with the post's id.
// TODO: remove the post with this id, but only if it's the signed-in
// member's own, and return how many rows were removed.
export async function deletePost(id: number) {
  return 1;
}

// ── Kudos: people and posts ends here ──

// ── Kudos: comments ──

// The comments under a post, on its page.
// TODO: return this post's comments, oldest first, each with its id, its
// author's handle, its body and its created_at.
export async function getComments(postId: number) {
  return sample.comments;
}

// The Comment button under a post calls this with what you typed.
// TODO: save a comment with this body, on this post, by the member who's
// signed in.
export async function addComment(postId: number, body: string) {
  // Saves nothing yet.
}

// The 💬 number on each card on the feed.
// TODO: return how many comments this post has, counted by Postgres.
export async function countComments(postId: number) {
  return sample.number(2);
}

// ── Kudos: comments ends here ──

// ── Kudos: rules ──

// The Sign up page calls this with the handle and name typed in.
// TODO: add this member to users, and return { id } with the id Postgres
// gave the new row.
export async function createUser(handle: string, name: string) {
  return { error: "Signing up isn't set up yet" };
}

// The Delete account button in Settings calls this with your id.
// TODO: delete this member's row from users, and nobody else's.
export async function deleteAccount(id: number) {
  // Deletes nothing yet.
}

// ── Kudos: rules ends here ──

// ── Kudos: ready for the meetup ──

// A post's ♥ button calls this with the post's id and yours.
// TODO: add one to the post's likes, and save who liked it in the likes table.
export async function likePost(postId: number, userId: number) {
  // Likes nothing yet.
}

// ── Kudos: ready for the meetup ends here ──

// ── Kudos: ship it ──

// The Save button under the Bio box in Settings calls this with what you typed.
// TODO: save this bio in the signed-in member's row of users, and return {}.
export async function updateBio(bio: string) {
  return {};
}

// ── Kudos: ship it ends here ──
