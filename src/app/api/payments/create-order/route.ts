import { NextResponse } from "next/server";
import { razorpayOrderSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = razorpayOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { amountInr, purpose, referenceId } = parsed.data;
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (
      keyId &&
      keySecret &&
      !keyId.includes("your_key_id") &&
      !keySecret.includes("your_razorpay_key_secret")
    ) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const res = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountInr * 100, // Razorpay expects paise
          currency: "INR",
          receipt: referenceId,
          notes: { purpose },
        }),
      });

      if (!res.ok) {
        return NextResponse.json(
          { error: "Razorpay order creation failed." },
          { status: 502 }
        );
      }

      const rzpOrder = await res.json();
      return NextResponse.json({
        mode: "razorpay_live",
        keyId,
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
      });
    }

    // Stubbed response when Razorpay credentials are not configured yet
    return NextResponse.json({
      mode: "razorpay_stub",
      keyId: keyId ?? "rzp_test_placeholder",
      orderId: `order_stub_${Date.now()}`,
      amount: amountInr * 100,
      currency: "INR",
      referenceId,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid payment request." },
      { status: 400 }
    );
  }
}
