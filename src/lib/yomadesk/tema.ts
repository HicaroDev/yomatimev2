import { cookies } from "next/headers";

// Temas visuais do YomaDesk. "v0" é o visual original; v1 e v3 são pré-visualizações.
export const TEMAS = ["v0", "v1", "v3"] as const;
export type TemaYomaDesk = (typeof TEMAS)[number];
export const COOKIE_TEMA = "yomadesk_tema";

export async function lerTema(): Promise<TemaYomaDesk> {
  const valor = (await cookies()).get(COOKIE_TEMA)?.value;
  return (TEMAS as readonly string[]).includes(valor ?? "") ? (valor as TemaYomaDesk) : "v0";
}
