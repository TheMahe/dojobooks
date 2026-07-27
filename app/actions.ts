"use server";

import { revalidatePath, updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { BOOKS_CACHE_TAG } from "@/lib/books";
import { MAX_REVIEW_LENGTH } from "@/lib/reviews";
import { auth } from "@/auth";

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
};

function str(form: FormData, key: string): string {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
}

export async function saveReview(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  // Server-side protection: reviews require a signed-in Discord user.
  const session = await auth();
  if (!session?.user?.id) {
    return {
      status: "error",
      message: "You must be signed in with Discord to leave a review.",
    };
  }
  const userId = session.user.id;

  const bookId = Number(formData.get("bookId"));
  const slug = str(formData, "slug");
  const rating = Number(formData.get("rating"));
  const text = str(formData, "text");

  if (!Number.isInteger(bookId) || bookId < 1 || !slug) {
    return { status: "error", message: "Something went wrong. Please retry." };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { status: "error", message: "Please pick a rating from 1 to 5." };
  }
  if (text.length < 4) {
    return { status: "error", message: "Please write a short review." };
  }
  if (text.length > MAX_REVIEW_LENGTH) {
    return {
      status: "error",
      message: `Please keep your review under ${MAX_REVIEW_LENGTH.toLocaleString()} characters.`,
    };
  }

  try {
    const book = await prisma.book.findUnique({
      where: { id: bookId },
      select: { slug: true },
    });
    if (!book || book.slug !== slug) {
      return { status: "error", message: "This book could not be verified." };
    }

    // One review per user per book — upsert lets the user edit their own.
    await prisma.review.upsert({
      where: { bookId_userId: { bookId, userId } },
      create: { bookId, userId, rating, text },
      update: { rating, text },
    });
  } catch (error) {
    console.error("Review save failed", error);
    return {
      status: "error",
      message: "Your review could not be saved. Please try again.",
    };
  }

  // Expire both the catalog and detail-query caches so the author immediately
  // sees the updated rating and review everywhere it is surfaced.
  updateTag(BOOKS_CACHE_TAG);
  revalidatePath(`/books/${slug}`);
  revalidatePath("/library");
  revalidatePath("/");

  return { status: "success", message: "Thanks — your review has been saved!" };
}
