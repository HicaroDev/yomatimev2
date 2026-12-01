"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { COOKIE_TEMA, TEMAS } from "./tema";

export async function definirTema(formData: FormData) {
  const valor = String(formData.get("tema") ?? "");
  if (!(TEMAS as readonly string[]).includes(valor)) return;
  (await cookies()).set(COOKIE_TEMA, valor, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/yomadesk", "layout");
}
