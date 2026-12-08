import { withSupabase } from "@supabase/server";

// Makes the HMAC-SHA256 code of `message` using `secret`, as hex text (the same format as Razorpay's signature)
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
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    // Job 1: who is calling? Only logged-in students reach this line.
    const studentId = ctx.userClaims.id;

    // What the browser sent: the three values Razorpay gave it after payment
    const body = await req.json().catch(() => null);
    const orderId = body?.razorpay_order_id;
    const paymentId = body?.razorpay_payment_id;
    const signature = body?.razorpay_signature;
    if (!orderId || !paymentId || !signature) {
      return Response.json({ error: "Missing payment details." }, { status: 400 });
    }

    // Job 2: is the signature real? Only Razorpay and we can make it, because it needs the secret key.
    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET");
    if (!keySecret) {
      console.error("RAZORPAY_KEY_SECRET is missing in Supabase secrets");
      return Response.json({ error: "Payments are not available right now." }, { status: 500 });
    }

    const expectedSignature = await hmacSha256Hex(keySecret, `${orderId}|${paymentId}`);
    if (expectedSignature !== signature) {
      console.error("Signature mismatch for order", orderId);
      return Response.json({ error: "We couldn't verify this payment." }, { status: 400 });
    }

        // Job 3: find this student's purchase for this order
    const { data: purchase, error: findError } = await ctx.supabaseAdmin
      .from("purchases")
      .select("id, payment_status")
      .eq("gateway_order_id", orderId)
      .eq("student_id", studentId)
      .maybeSingle();

    if (findError) {
      console.error("Purchase lookup failed:", findError.message);
      return Response.json({ error: "Payment received, but we couldn't unlock your course. Please contact support." }, { status: 500 });
    }
    if (!purchase) {
      console.error("No purchase on this account for order", orderId);
      return Response.json({ error: "We couldn't find this order on your account. Please contact support." }, { status: 404 });
    }
    if (purchase.payment_status === "completed") {
      // Already unlocked (a second click, or the webhook got here first). Nothing to do.
      return Response.json({ success: true });
    }
    if (purchase.payment_status !== "pending") {
      console.error("Not completing order", orderId, "because it is", purchase.payment_status);
      return Response.json({ error: "This order can't be completed. Please contact support." }, { status: 409 });
    }

    // Job 4: mark it completed. This is what unlocks the class.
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
      // 23505 = a unique rule said no: this student already has this course from another payment
      if (updateError.code === "23505") {
        console.error("Duplicate payment, refund needed:", orderId, paymentId);
        return Response.json({ error: "You already have this course. Please contact support to get this extra payment refunded." }, { status: 409 });
      }
      console.error("Completing the purchase failed:", updateError.message);
      return Response.json({ error: "Payment received, but we couldn't unlock your course. Please contact support." }, { status: 500 });
    }

    return Response.json({ success: true });
  }),
};