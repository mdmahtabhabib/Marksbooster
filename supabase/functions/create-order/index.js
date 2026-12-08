import { withSupabase } from "@supabase/server";

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    // Job 1: who is calling? Only logged-in students reach this line.
    const studentId = ctx.userClaims.id;
    const email = ctx.userClaims.email;

       // What the browser sent: which product to buy
    const body = await req.json().catch(() => null);
    const productCode = body?.productCode;
    if (typeof productCode !== "string" || productCode === "") {
      return Response.json({ error: "Missing product code." }, { status: 400 });
    }

    // Job 2: read the product from the database
    const { data: product, error: productError } = await ctx.supabase
      .from("products")
      .select("product_code, name, price, access_until, unlocks_class")
      .eq("product_code", productCode)
      .eq("is_active", true)
      .maybeSingle();

    if (productError) {
      console.error("Product lookup failed:", productError.message);
      return Response.json({ error: "Couldn't load the course. Please try again." }, { status: 500 });
    }
    if (!product) {
      return Response.json({ error: "This course is not available." }, { status: 404 });
    }
    if (new Date(product.access_until) <= new Date()) {
      return Response.json({ error: "This course has ended." }, { status: 400 });
    }
    
    // Job 3: does this student already own this class?
    const { data: alreadyOwns, error: ownsError } = await ctx.supabase.rpc("has_class_access", {
      target_class: product.unlocks_class,
    });

    if (ownsError) {
      console.error("Ownership check failed:", ownsError.message);
      return Response.json({ error: "Couldn't check your purchases. Please try again." }, { status: 500 });
    }
    if (alreadyOwns) {
      return Response.json({ error: "You already have this course." }, { status: 409 });
    }

    
    // Job 4: ask Razorpay to create an order
    const keyId = Deno.env.get("RAZORPAY_KEY_ID");
    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET");
    if (!keyId || !keySecret) {
      console.error("Razorpay keys are missing in Supabase secrets");
      return Response.json({ error: "Payments are not available right now." }, { status: 500 });
    }

    const amountInPaise = Math.round(Number(product.price) * 100);

    const razorpayResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + btoa(`${keyId}:${keySecret}`),
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt: `${product.product_code}-${Date.now()}`,
        notes: { student_id: studentId, product_code: product.product_code },
      }),
    }).catch(() => null);

    if (!razorpayResponse) {
      console.error("Could not reach Razorpay");
      return Response.json({ error: "Couldn't start the payment. Please try again." }, { status: 502 });
    }
    if (!razorpayResponse.ok) {
      console.error("Razorpay refused the order:", razorpayResponse.status, await razorpayResponse.text());
      return Response.json({ error: "Couldn't start the payment. Please try again." }, { status: 502 });
    }

    const order = await razorpayResponse.json();

        // Job 5: save a "pending" purchase, then send the browser what the popup needs
    const { error: insertError } = await ctx.supabaseAdmin.from("purchases").insert({
      student_id: studentId,
      product_code: product.product_code,
      amount_paid: product.price,
      payment_status: "pending",
      gateway_order_id: order.id,
      expires_at: product.access_until,
    });

    if (insertError) {
      console.error("Saving the pending purchase failed:", insertError.message);
      return Response.json({ error: "Couldn't start the payment. Please try again." }, { status: 500 });
    }

    return Response.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
      productName: product.name,
      email,
    }); 
  }),
};