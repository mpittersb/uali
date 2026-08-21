export type LeadPayload = {
  responses: Record<string, unknown>;
  sector: string;
  utm: Record<string, string>;
  referrer: string | null;
  landingPath: string;
  timestamp: string;
};

export async function submitLead(payload: LeadPayload): Promise<boolean> {
  const webhookUrl = process.env.LEAD_WEBHOOK_URL;

  if (!webhookUrl) {
    console.error('[leads] LEAD_WEBHOOK_URL no está configurado, el lead no se reenvía', payload);
    return false;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error('[leads] el webhook respondió con error', response.status);
      return false;
    }

    return true;
  } catch (error) {
    console.error('[leads] fallo al reenviar el lead al webhook', error);
    return false;
  }
}
