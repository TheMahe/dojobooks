"use client";

import { useActionState } from "react";
import { saveReview, type FormState } from "@/app/actions";
import { RatingInput } from "./RatingInput";
import { Avatar } from "./Avatar";
import { MAX_REVIEW_LENGTH } from "@/lib/reviews";

const initial: FormState = { status: "idle" };

const fieldClass =
  "w-full rounded-lg border border-line bg-background px-4 py-3 text-white placeholder:text-neutral-500 focus:border-accent";

export function ReviewForm({
  bookId,
  slug,
  reviewer,
  defaultRating = 0,
  defaultText = "",
  isEditing = false,
}: {
  bookId: number;
  slug: string;
  reviewer: { name?: string | null; image?: string | null };
  defaultRating?: number;
  defaultText?: string;
  isEditing?: boolean;
}) {
  const [state, formAction, pending] = useActionState(saveReview, initial);

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-line bg-surface p-5 sm:p-6"
    >
      <h3 className="font-heading text-lg font-semibold uppercase tracking-wide text-white">
        {isEditing ? "Update your review" : "Leave a review"}
      </h3>
      <div className="mt-2 flex items-center gap-2 text-sm text-neutral-400">
        <Avatar name={reviewer.name} image={reviewer.image} size={24} />
        <span>
          Posting as{" "}
          <span className="text-white">{reviewer.name ?? "Dojo member"}</span>
        </span>
      </div>

      <input type="hidden" name="bookId" value={bookId} />
      <input type="hidden" name="slug" value={slug} />

      <div className="mt-5 grid gap-4">
        <div>
          <p className="mb-1.5 font-heading text-xs uppercase tracking-widest text-neutral-500">
            Your rating
          </p>
          <RatingInput defaultValue={defaultRating} />
        </div>

        <div>
          <label
            htmlFor="review-text"
            className="mb-1.5 block font-heading text-xs uppercase tracking-widest text-neutral-500"
          >
            Review
          </label>
          <textarea
            id="review-text"
            name="text"
            required
            minLength={4}
            maxLength={MAX_REVIEW_LENGTH}
            rows={4}
            defaultValue={defaultText}
            placeholder="What did you think? Who is it good for?"
            className={`${fieldClass} resize-y`}
          />
        </div>
      </div>

      {state.status !== "idle" && state.message && (
        <p
          role={state.status === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`mt-4 text-sm ${
            state.status === "success" ? "text-accent" : "text-red-400"
          }`}
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-5 inline-flex items-center justify-center rounded-lg bg-accent px-5 py-3 font-heading text-sm font-semibold uppercase tracking-wide text-black transition-colors hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending
          ? "Saving…"
          : isEditing
            ? "Update review"
            : "Post review"}
      </button>
    </form>
  );
}
