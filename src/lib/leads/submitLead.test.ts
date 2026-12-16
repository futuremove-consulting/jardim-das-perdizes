import { expect, it, vi } from "vitest";
import { submitLeadAction } from "./submitLead";

it("refuses to read or submit payloads even if CRM credentials are present", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  vi.stubEnv("APP_MODE", "prod");
  vi.stubEnv("SUPABASE_URL", "https://crm.invalid");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-only-sentinel");
  try {
    const payload = new Proxy({}, { get() { throw new Error("payload read forbidden"); } });
    const result = await submitLeadAction(payload);
    expect(result.ok).toBe(false);
    expect(result.storage).toBe("rejected");
    expect(result.errors?.form).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  }
});
