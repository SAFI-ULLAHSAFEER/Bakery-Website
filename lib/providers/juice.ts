/**
 * MCB Payment Gateway (Mastercard MPGS) 3-Party Checkout adapter.
 * Juice is exposed on the gateway-hosted payment page once request-to-pay is
 * enabled on the merchant profile. Docs: mcb.gateway.mastercard.com/api/documentation
 */

type GatewayConfig = {
  baseUrl: string;
  version: string;
  merchantId: string;
  password: string;
};

export type JuiceSession = {
  sessionId: string;
  successIndicator: string;
  redirectUrl: string;
};

export type JuiceOrderStatus = {
  success: boolean;
  status: string | null;
  result: string | null;
  amount: string | null;
  currency: string | null;
  raw: Record<string, unknown>;
};

function gatewayConfig(): GatewayConfig {
  const merchantId = (process.env.JUICE_MERCHANT_ID ?? process.env.JUICE_CLIENT_ID ?? "").trim();
  const password = (process.env.JUICE_API_PASSWORD ?? process.env.JUICE_CLIENT_SECRET ?? "").trim();
  if (!merchantId || !password) {
    throw new Error("Juice live mode requires JUICE_MERCHANT_ID and JUICE_API_PASSWORD in the environment.");
  }
  return {
    baseUrl: (process.env.JUICE_GATEWAY_URL ?? "https://mcb.gateway.mastercard.com").replace(/\/$/, ""),
    version: process.env.JUICE_API_VERSION ?? "100",
    merchantId,
    password,
  };
}

function authHeader(config: GatewayConfig) {
  const token = Buffer.from(`merchant.${config.merchantId}:${config.password}`).toString("base64");
  return `Basic ${token}`;
}

export function juiceConfigured() {
  return Boolean(
    (process.env.JUICE_MERCHANT_ID ?? process.env.JUICE_CLIENT_ID) &&
      (process.env.JUICE_API_PASSWORD ?? process.env.JUICE_CLIENT_SECRET),
  );
}

export function juiceLive() {
  return process.env.PAYMENT_MODE === "live";
}

export async function createJuiceCheckout(input: {
  orderNo: string;
  amount: number;
  description: string;
  returnUrl: string;
  customerEmail?: string | null;
}): Promise<JuiceSession> {
  const config = gatewayConfig();
  const body: Record<string, unknown> = {
    apiOperation: "INITIATE_CHECKOUT",
    interaction: {
      operation: "PAY",
      returnUrl: input.returnUrl,
      merchant: { name: "LAAM Shawarma & Falafel" },
    },
    order: {
      id: input.orderNo,
      amount: input.amount.toFixed(2),
      currency: "MUR",
      description: input.description,
    },
  };
  if (input.customerEmail) {
    (body.interaction as Record<string, unknown>).displayControl = { customerEmail: "HIDE" };
  }

  const response = await fetch(`${config.baseUrl}/api/rest/version/${config.version}/merchant/${config.merchantId}/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authHeader(config) },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const data = (await response.json().catch(() => null)) as
    | { result?: string; session?: { id?: string; interaction?: { redirectUrl?: string } }; successIndicator?: string; error?: { explanation?: string } }
    | null;

  if (!response.ok || data?.result !== "SUCCESS" || !data?.session?.id || !data.session.interaction?.redirectUrl) {
    throw new Error(`Juice checkout could not start: ${data?.error?.explanation ?? `gateway responded ${response.status}`}`);
  }

  return {
    sessionId: data.session.id,
    successIndicator: data.successIndicator ?? "",
    redirectUrl: data.session.interaction.redirectUrl,
  };
}

export async function retrieveJuiceOrder(orderNo: string): Promise<JuiceOrderStatus> {
  const config = gatewayConfig();
  const response = await fetch(
    `${config.baseUrl}/api/rest/version/${config.version}/merchant/${config.merchantId}/order/${encodeURIComponent(orderNo)}`,
    { headers: { Authorization: authHeader(config) }, cache: "no-store" },
  );
  const data = (await response.json().catch(() => null)) as
    | { result?: string; status?: string; order?: { amount?: string; currency?: string }; error?: { explanation?: string } }
    | null;
  if (!response.ok) {
    throw new Error(`Juice order lookup failed: ${data?.error?.explanation ?? `gateway responded ${response.status}`}`);
  }
  return {
    success: data?.result === "SUCCESS",
    status: data?.status ?? null,
    result: data?.result ?? null,
    amount: data?.order?.amount ?? null,
    currency: data?.order?.currency ?? null,
    raw: (data ?? {}) as Record<string, unknown>,
  };
}

export async function refundJuiceOrder(orderNo: string, amount: number) {
  const config = gatewayConfig();
  const response = await fetch(
    `${config.baseUrl}/api/rest/version/${config.version}/merchant/${config.merchantId}/order/${encodeURIComponent(orderNo)}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: authHeader(config) },
      body: JSON.stringify({
        apiOperation: "REFUND",
        transaction: { amount: amount.toFixed(2), currency: "MUR" },
      }),
      cache: "no-store",
    },
  );
  const data = (await response.json().catch(() => null)) as
    | { result?: string; error?: { explanation?: string } }
    | null;
  if (!response.ok || data?.result !== "SUCCESS") {
    throw new Error(`Juice refund failed: ${data?.error?.explanation ?? `gateway responded ${response.status}`}`);
  }
  return data;
}
