// Loads Razorpay's checkout script once, only when a student is about to pay.
// Resolves true when window.Razorpay is ready, false if the script couldn't load.
const CHECKOUT_URL = "https://checkout.razorpay.com/v1/checkout.js";

export function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = CHECKOUT_URL;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}