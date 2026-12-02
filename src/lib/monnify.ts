interface MonnifyInitParams {
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentReference: string;
  paymentDescription: string;
  redirectUrl: string;
}

interface MonnifyInitResult {
  success: boolean;
  paymentUrl?: string;
  paymentRef?: string;
  error?: string;
}

interface MonnifyVerifyResult {
  success: boolean;
  paymentStatus?: "SUCCESS" | "FAILED" | "PENDING";
  amount?: number;
  error?: string;
}

const MONNIFY_BASE_URL = process.env.MONNIFY_BASE_URL || "https://sandbox.monnify.com";
const MONNIFY_API_KEY = process.env.MONNIFY_API_KEY || "";
const MONNIFY_SECRET_KEY = process.env.MONNIFY_SECRET_KEY || "";
const MONNIFY_CONTRACT_CODE = process.env.MONNIFY_CONTRACT_CODE || "";

function getAuthHeader(): string {
  const credentials = `${MONNIFY_API_KEY}:${MONNIFY_SECRET_KEY}`;
  return `Basic ${Buffer.from(credentials).toString("base64")}`;
}

async function getMonnifyAccessToken(): Promise<string | null> {
  try {
    const response = await fetch(`${MONNIFY_BASE_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: {
        Authorization: getAuthHeader(),
      },
      cache: "no-store",
    });

    const data = await response.json();
    if (!response.ok || data.requestSuccessful !== true) {
      console.error("Monnify auth error:", data.responseMessage || response.statusText);
      return null;
    }

    return data.responseBody?.accessToken ?? null;
  } catch (error) {
    console.error("Monnify auth request error:", error);
    return null;
  }
}

export async function initMonnifyPayment(params: MonnifyInitParams): Promise<MonnifyInitResult> {
  if (!MONNIFY_API_KEY || !MONNIFY_SECRET_KEY || !MONNIFY_CONTRACT_CODE) {
    // Return mock success for development without Monnify credentials
    if (process.env.NODE_ENV === "development") {
      return {
        success: true,
        paymentUrl: `${process.env.NEXT_PUBLIC_APP_URL}/order/mock-success?ref=${params.paymentReference}`,
        paymentRef: params.paymentReference,
      };
    }
    return { success: false, error: "Monnify credentials not configured" };
  }

  try {
    const response = await fetch(`${MONNIFY_BASE_URL}/api/v1/merchant/transactions/init-transaction`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: getAuthHeader(),
      },
      body: JSON.stringify({
        amount: params.amount,
        customerName: params.customerName,
        customerEmail: params.customerEmail,
        customerMobileNumber: params.customerPhone,
        paymentReference: params.paymentReference,
        paymentDescription: params.paymentDescription,
        contractCode: MONNIFY_CONTRACT_CODE,
        redirectUrl: params.redirectUrl,
        currencyCode: "NGN",
        paymentMethods: ["CARD", "ACCOUNT_TRANSFER", "USSD"],
        incomeSplitConfig: [],
      }),
    });

    const data = await response.json();

    if (!response.ok || data.requestSuccessful !== true) {
      return { success: false, error: data.responseMessage || "Failed to initialize payment" };
    }

    return {
      success: true,
      paymentUrl: data.responseBody.checkoutUrl,
      paymentRef: data.responseBody.transactionReference,
    };
  } catch (error) {
    console.error("Monnify init error:", error);
    return { success: false, error: "Failed to connect to payment gateway" };
  }
}

export async function verifyMonnifyPayment(reference: string): Promise<MonnifyVerifyResult> {
  if (!MONNIFY_API_KEY || !MONNIFY_SECRET_KEY) {
    return { success: false, error: "Monnify credentials not configured" };
  }

  try {
    const accessToken = await getMonnifyAccessToken();
    if (!accessToken) {
      return { success: false, error: "Failed to authenticate with Monnify" };
    }

    // Monnify transaction references contain "|" (e.g. MNFY|...), while merchant payment references do not.
    const queryParam = reference.includes("|") ? "transactionReference" : "paymentReference";
    const response = await fetch(
      `${MONNIFY_BASE_URL}/api/v2/merchant/transactions/query?${queryParam}=${encodeURIComponent(reference)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      },
    );

    const data = await response.json();

    if (!response.ok || data.requestSuccessful !== true || !data.responseBody) {
      return { success: false, error: data.responseMessage || "Failed to verify payment" };
    }

    const transaction = data.responseBody;
    const rawStatus = String(transaction.paymentStatus ?? "").toUpperCase();

    let paymentStatus: MonnifyVerifyResult["paymentStatus"] = "PENDING";
    if (rawStatus === "PAID" || rawStatus === "OVERPAID" || rawStatus === "SUCCESS") {
      paymentStatus = "SUCCESS";
    } else if (rawStatus === "FAILED" || rawStatus === "CANCELLED" || rawStatus === "EXPIRED") {
      paymentStatus = "FAILED";
    }

    return {
      success: true,
      paymentStatus,
      amount: Number(transaction.amountPaid ?? 0),
    };
  } catch (error) {
    console.error("Monnify verify error:", error);
    return { success: false, error: "Failed to verify payment" };
  }
}