import { withSupabase } from "@supabase/server";

// Same helper as in verify-payment: HMAC-SHA256 of `message` using `secret`, as hex text
async function hmacSha256Hex(secret, message) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signatureBytes = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(signatureBytes))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export default {
  // "none": Razorpay sends no Supabase key or login. The signature check below is the lock.
   fetch: withSupabase({ auth: "none" }, async (req, ctx) => {
    // Job 1: did this message really come from Razorpay?
    const webhookSecret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET");
    if (!webhookSecret) {
      console.error("RAZORPAY_WEBHOOK_SECRET is missing in Supabase secrets");
      return Response.json({ error: "Webhook not set up." }, { status: 500 });
    }

    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const expectedSignature = await hmacSha256Hex(webhookSecret, rawBody);
    if (signature !== expectedSignature) {
      console.error("Webhook signature mismatch");
      return Response.json({ error: "Invalid signature." }, { status: 400 });
    }

    // Job 2: we only act on "order.paid" (the whole order is paid)
    const event = JSON.parse(rawBody);
    if (event.event !== "order.paid") {
      return Response.json({ ignored: event.event });
    }

    const orderId = event.payload.order.entity.id;
    const paymentId = event.payload.payment.entity.id;

       // Job 3: find the purchase for this order
    const { data: purchase, error: findError } = await ctx.supabaseAdmin
      .from("purchases")
      .select("id, payment_status")
      .eq("gateway_order_id", orderId)
      .maybeSingle();

    if (findError) {
      console.error("Webhook lookup failed:", findError.message);
      return Response.json({ error: "Lookup failed." }, { status: 500 });
    }
    if (!purchase) {
      console.error("Webhook: no purchase for order", orderId);
      return Response.json({ received: true });
    }
    if (purchase.payment_status !== "pending") {
      console.log("Webhook: order", orderId, "is already", purchase.payment_status);
      return Response.json({ received: true });
    }

    // Job 4: mark it completed. This unlocks the class even if the student closed the tab.
    const { error: updateError } = await ctx.supabaseAdmin
      .from("purchases")
      .update({
        payment_status: "completed",
        payment_reference: paymentId,
        purchased_at: new Date().toISOString(),
      })
      .eq("id", purchase.id)
      .eq("payment_status", "pending");

    if (updateError) {
      // 23505 = this student already has this course from another payment
      if (updateError.code === "23505") {
        console.error("Duplicate payment, refund needed:", orderId, paymentId);
        return Response.json({ received: true });
      }
      console.error("Webhook couldn't complete the purchase:", updateError.message);
      return Response.json({ error: "Update failed." }, { status: 500 });
    }

    console.log("Webhook completed order", orderId, paymentId);
    return Response.json({ received: true });
  }),
};