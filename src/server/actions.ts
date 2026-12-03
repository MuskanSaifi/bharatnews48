"use server";

import { AuthError } from "next-auth";
import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { signIn, signOut } from "@/auth";
import { rateLimit } from "@/lib/rate-limit";
import type { ArticleInput } from "@/lib/types";
import { sessionUser } from "@/server/guard";
import {
  bulkArticleAction,
  deleteAd,
  deleteBreaking,
  deleteCategory,
  deleteMedia,
  deletePodcast,
  moderateComment,
  postComment,
  registerReader,
  removeSampleContent,
  saveAd,
  saveArticle,
  saveBreaking,
  saveCategory,
  saveHomepage,
  saveLive,
  savePage,
  savePodcast,
  saveSettings,
  saveUser,
  sendContact,
  setMessageStatus,
  setUserActive,
  subscribeNewsletter,
  updateMedia,
} from "@/server/mutations";
import { listMedia } from "@/server/queries";

async function ip() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "local").split(",")[0].trim();
}

export async function loginAction(_prev: { error: string }, formData: FormData) {
  const email = String(formData.get("email") || "").toLowerCase().trim();
  const password = String(formData.get("password") || "");
  if (!rateLimit(`login-form:${email}`, 8, 10 * 60 * 1000).ok) {
    return { error: "Too many attempts. Wait a few minutes and try again." };
  }
  try {
    await signIn("credentials", { email, password, redirectTo: "/auth/redirect" });
  } catch (error) {
    if (error instanceof AuthError) return { error: "Invalid email or password." };
    throw error;
  }
  return { error: "" };
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}

export async function setLanguage(formData: FormData) {
  const lang = formData.get("lang") === "en" ? "en" : "hi";
  (await cookies()).set("bn_lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
}

export async function saveArticleAction(input: ArticleInput) {
  return saveArticle(input);
}

export async function bulkArticlesAction(ids: string[], action: "publish" | "archive" | "delete" | "restore") {
  return bulkArticleAction(ids, action);
}

export async function removeSampleAction() {
  return removeSampleContent();
}

export async function saveCategoryAction(input: unknown) {
  return saveCategory(input);
}

export async function deleteCategoryAction(id: string) {
  return deleteCategory(id);
}

export async function saveUserAction(input: unknown) {
  return saveUser(input);
}

export async function setUserActiveAction(id: string, active: boolean) {
  return setUserActive(id, active);
}

export async function saveBreakingAction(input: unknown) {
  return saveBreaking(input);
}

export async function deleteBreakingAction(id: string) {
  return deleteBreaking(id);
}

export async function saveLiveAction(input: unknown) {
  return saveLive(input);
}

export async function savePodcastAction(input: unknown) {
  return savePodcast(input);
}

export async function deletePodcastAction(id: string) {
  return deletePodcast(id);
}

export async function saveAdAction(input: unknown) {
  return saveAd(input);
}

export async function deleteAdAction(id: string) {
  return deleteAd(id);
}

export async function savePageAction(input: unknown) {
  return savePage(input);
}

export async function saveSettingsAction(input: unknown) {
  return saveSettings(input);
}

export async function saveHomepageAction(sections: { key: string; visible: boolean; order: number }[]) {
  return saveHomepage(sections);
}

export async function moderateCommentAction(id: string, status: "approved" | "rejected" | "spam" | "pending") {
  return moderateComment(id, status);
}

export async function setMessageStatusAction(id: string, status: "new" | "read" | "archived") {
  return setMessageStatus(id, status);
}

export async function updateMediaAction(id: string, alt: string, showInGallery: boolean) {
  return updateMedia(id, alt, showInGallery);
}

export async function deleteMediaAction(id: string) {
  return deleteMedia(id);
}

export async function listMediaAction(type?: string) {
  const user = await sessionUser();
  if (!user || user.role === "user") return [];
  return listMedia(type);
}

export async function newsletterAction(_prev: { error: string; message: string }, formData: FormData) {
  if (!rateLimit(`sub:${await ip()}`, 6, 10 * 60 * 1000).ok) return { error: "Too many attempts.", message: "" };
  const result = await subscribeNewsletter({
    email: formData.get("email"),
    language: formData.get("language"),
    website: formData.get("website"),
  });
  return result.ok ? { error: "", message: result.message || "You are on the list." } : { error: result.error, message: "" };
}

export async function contactAction(_prev: { error: string; message: string }, formData: FormData) {
  if (!rateLimit(`contact:${await ip()}`, 5, 15 * 60 * 1000).ok) return { error: "Too many messages. Try again later.", message: "" };
  const result = await sendContact({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    website: formData.get("website"),
  });
  return result.ok ? { error: "", message: result.message || "Message received." } : { error: result.error, message: "" };
}

export async function commentAction(_prev: { error: string; message: string }, formData: FormData) {
  if (!rateLimit(`comment:${await ip()}`, 5, 10 * 60 * 1000).ok) return { error: "Too many comments.", message: "" };
  const result = await postComment(
    {
      articleId: formData.get("articleId"),
      name: formData.get("name"),
      email: formData.get("email"),
      body: formData.get("body"),
      website: formData.get("website"),
    },
    await sessionUser(),
  );
  return result.ok ? { error: "", message: result.message || "Comment sent for review." } : { error: result.error, message: "" };
}

export async function registerAction(_prev: { error: string; message: string }, formData: FormData) {
  if (!rateLimit(`register:${await ip()}`, 5, 15 * 60 * 1000).ok) return { error: "Too many attempts.", message: "" };
  const result = await registerReader({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    website: formData.get("website"),
  });
  return result.ok ? { error: "", message: result.message || "Account created." } : { error: result.error, message: "" };
}
