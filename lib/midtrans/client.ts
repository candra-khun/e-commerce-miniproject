import { MidtransSnapPayload } from "@/lib/types";

export function getMidtransServerKey(): string {
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key) {
    throw new Error("MIDTRANS_SERVER_KEY is not defined");
  }
  return key;
}

export function getMidtransAuthHeader(): string {
  const serverKey = getMidtransServerKey();
  return `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
}

export async function createMidtransTransaction(payload: MidtransSnapPayload): Promise<{ token: string; redirect_url: string }> {
  const authHeader = getMidtransAuthHeader();
  const response = await fetch("https://app.sandbox.midtrans.com/snap/v1/transactions", {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
      "Authorization": authHeader,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Midtrans API error: ${response.status} - ${errText}`);
  }

  return response.json();
}

export async function getMidtransTransactionStatus(midtransOrderId: string): Promise<any> {
  const authHeader = getMidtransAuthHeader();
  const response = await fetch(
    `https://api.sandbox.midtrans.com/v2/${midtransOrderId}/status`,
    {
      method: "GET",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": authHeader,
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch status from Midtrans: ${response.statusText}`);
  }

  return response.json();
}
