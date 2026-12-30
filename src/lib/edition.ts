import "server-only";

// Novaryns Ultra Community Edition — open-source single-user edition.
// All commercial Pro/Cloud/multi-user/billing features are physically removed.

export const editionName = "oss" as "oss" | "pro" | "cloud";

export async function proEnabled(): Promise<boolean> {
  return false;
}

export async function licenseCredentials(): Promise<{ server: string; key: string; host: string }> {
  return { server: "", key: "", host: "self-host" };
}

export async function activateProLicense(): Promise<{ ok: boolean; error?: string }> {
  return { ok: false, error: "Community edition does not support commercial licenses" };
}

export function isLicenseIssuerHost(_hostRaw?: string | null): boolean {
  return false;
}

export function isLicenseIssuer(_request?: Request): boolean {
  return false;
}
