"use server";

import type { LeadFieldErrors } from "./validation";

export interface SubmitLeadResult {
  ok: boolean;
  storage?: "demo" | "supabase" | "rejected";
  errors?: LeadFieldErrors;
}

/** No payload parsing, network, or persistence is available in validation. */
export async function submitLeadAction(_payload: unknown): Promise<SubmitLeadResult> {
  void _payload;
  return { ok: false, storage: "rejected", errors: {
    form: "O envio está desativado nesta versão de validação.",
  } };
}
