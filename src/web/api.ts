export interface Conversion {
  id: number;
  km: string;
  miles: string;
  createdAt: string;
}

/** An error whose message is meant for the user. */
export class ValidationError extends Error {}

export async function listConversions(): Promise<Conversion[]> {
  const response = await fetch('/api/conversions');
  if (!response.ok) throw new Error(`GET failed: ${response.status}`);
  return response.json();
}

export async function createConversion(km: string): Promise<Conversion> {
  const response = await fetch('/api/conversions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ km }),
  });
  if (response.status === 400) throw new ValidationError((await response.json()).message);
  if (!response.ok) throw new Error(`POST failed: ${response.status}`);
  return response.json();
}
