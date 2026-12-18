"use server";
// What the buttons and forms on Kudos do. You don't need to change this file.
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { addComment, createPost, createUser, deleteAccount, deletePost, likePost, updateBio } from "@/lib/data";
import { canSwitchUser, getMe, signInAs, signOut } from "@/lib/session";

export async function switchUser(id: number, handle: string) {
  await signInAs({ id, handle });
  refresh();
}

export async function post(body: string): Promise<{ id?: number; error?: string }> {
  const result: { id?: number; error?: string } = await createPost(body);
  return { id: result.id, error: result.error };
}

// Goes home when the post was removed. Otherwise the page stays as it is.
export async function removePost(id: number): Promise<{ error?: string }> {
  const removed = await deletePost(id);
  if (removed === 1) redirect("/");
  return { error: "This post is gone, or it isn't yours" };
}

export async function comment(postId: number, body: string) {
  await addComment(postId, body.trim());
  refresh();
}

// A member's page is at /<handle>, so nobody can take the name of one of Kudos's own pages.
const PAGES = ["search", "settings", "signup"];

// Signs the new member in, the way Switch user does, and opens the feed.
export async function signUp(handle: string, name: string): Promise<{ error?: string }> {
  if (!canSwitchUser) return { error: "Sign-ups are closed" };
  if (PAGES.includes(handle)) return { error: "Kudos has a page with that name" };
  const result: { id?: number; error?: string } = await createUser(handle, name);
  if (result.id === undefined) return { error: result.error ?? "Something went wrong" };
  await signInAs({ id: result.id, handle });
  redirect("/");
}

// Signs you back in as you, but only once the account is gone: if
// deleteAccount throws, you stay signed in as who you were.
export async function deleteMyAccount() {
  if (!canSwitchUser) return;
  const me = await getMe();
  await deleteAccount(me.id);
  await signOut();
  refresh();
}

// The ♥ button. It doesn't know whether you've liked the post already, so a
// second press sends a second like.
export async function like(postId: number): Promise<{ error?: string }> {
  const me = await getMe();
  // likePost gives back nothing, or { error } when the like is refused.
  const result = (await likePost(postId, me.id)) as unknown as { error?: string } | undefined;
  if (result?.error) return { error: result.error };
  refresh();
  return {};
}

export async function saveBio(bio: string): Promise<{ error?: string }> {
  const result: { error?: string } = await updateBio(bio);
  if (result.error) return { error: result.error };
  refresh();
  return {};
}
