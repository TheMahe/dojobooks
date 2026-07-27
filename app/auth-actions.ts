"use server";

import { signIn, signOut } from "@/auth";

export async function signInWithDiscord(formData?: FormData) {
  const redirectTo =
    (typeof formData?.get("redirectTo") === "string" &&
      (formData.get("redirectTo") as string)) ||
    "/";
  await signIn("discord", { redirectTo });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
