import { useContext, useEffect, useState } from "react";
import { Link , useParams } from "react-router-dom";
import {Helmet} from "react-helmet-async";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AuthContext } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import Spinner from "@/Components/ui/Spinner";
import OrderSummary from "./OrderSummary";
import PaySummary from "./PaySummary";
import { loadRazorpay } from "./razorpay";


const PRIMARY_BUTTON =
"inline-block bg-blue-600 hover:bg-blue-700 text-white  font-semibold px-6 py-3 rounded-xl cursor-pointer" ;

// Small  centered card for the error / not found / already owned screens.

function StatusCard({ title, children }){
  return(
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4" >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 max-w-md w-full text-center" >
        <h1 className="text-xl font-bold text-slate-900 mb-2" >{title}</h1>
        {children}
      </div>
    </div>
  );
}


const PAY_ERROR = "Couldn't start the payment. Please try again.";
const VERIFY_ERROR = "We couldn't confirm your payment yet.";

// Reads the message our server function sent, e.g. "You already have this course."
// If there's no message (e.g. the internet dropped), it returns `fallback` instead.
async function readFunctionError(error, fallback = PAY_ERROR){
  try {
    const body = await error.context.json();
    return body.error || fallback;
  } catch {
    return fallback;
  }
}

export default function PaymentPage(){
  const { productCode } = useParams();

    const {session , unlockedClasses, refreshPurchases } = useContext(AuthContext);

  const [product, setProduct ] = useState(null);
  const [status, setStatus] = useState("loading");

    const [paying, setPaying] = useState(false);
  const [payMessage, setPayMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProduct(){
      setStatus("loading");

      const {data, error} = await supabase
      .from("products")
      .select("product_code, name, price, access_until, unlocks_class")
      .eq("product_code" , productCode)
      .maybeSingle();

      if (cancelled) return;

      if (error){
        setStatus("error");
        return;
      }
      if(!data){
        setStatus("notFound");
        return;
      }

      setProduct(data);
      setStatus("ready");
    }

    
   loadProduct();
   return() =>{ cancelled = true;};
  },[productCode]);

  async function handleLogout(){
    const { error } = await supabase.auth.signOut();
    if(error) console.error("Logout failed" , error.message);
  }

  
  async function handlePay(){
    setPaying(true);
    setPayMessage("");

    // 1. Ask our server to create the order (the price is decided there, not here)
    const { data: order, error } = await supabase.functions.invoke("create-order", {
      body: { productCode: product.product_code },
    });

    if (error){
      setPayMessage(await readFunctionError(error));
      setPaying(false);
      return;
    }

    // 2. Load Razorpay's popup code
    const loaded = await loadRazorpay();
    if (!loaded){
      setPayMessage("Couldn't open the payment window. Check your internet and try again.");
      setPaying(false);
      return;
    }

        // 3. Open Razorpay's popup with the order from our server
    const razorpay = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: "MarksBooster",
      description: order.productName,
      prefill: {
        name: session?.user?.user_metadata?.full_name || "",
        email: order.email,
      },
      theme: { color: "#2563eb" },
            handler: async (response) => {
        // 4. Paid. Our server checks the signature and unlocks the course.
        const { error: verifyError } = await supabase.functions.invoke("verify-payment", {
          body: response,
        });

        if (verifyError){
          setPayMessage(await readFunctionError(verifyError, VERIFY_ERROR));
          setStatus("unconfirmed");
          return;
        }

        // 5. Reload this student's purchases, so the page shows "You already have …"
        refreshPurchases();
        setPaying(false);
      },
      modal: {
        ondismiss: () => {
          setPaying(false);
          setPayMessage("Payment not completed. You can try again.");
        },
      },
    });
    razorpay.open();
  }

  if (status === "loading" || unlockedClasses === null ) return <Spinner />
  if (status === "error"){
    return(
      <StatusCard title="Couldn't load this course" >
     <p className="text-sm text-slate-500 mb-6"> Please check your internet connection and try again  </p>
      </StatusCard>
    );
  }

  if(status === "notFound"){
    return(
      <StatusCard title="This course is not available" >
    <p className="text-sm text-slate-500 mb-6 " > The link may be wrong or the course has ended.</p>
    <Link to="/" className={PRIMARY_BUTTON}>Back to home</Link>
      </StatusCard>
    );
  }

  
  if (status === "unconfirmed"){
    return(
      <StatusCard title="Payment received" >
        <p className="text-sm text-slate-500 mb-2" >{payMessage}</p>
        <p className="text-sm text-slate-500" >
          Please don't pay again. Email{" "}
          <a href="mailto:support@marksbooster.com" className="font-medium text-blue-600 hover:underline" >
            support@marksbooster.com
          </a>{" "}
          and we'll sort it out.
        </p>
      </StatusCard>
    );
  }

  if (unlockedClasses.includes(product.unlocks_class)){
    return(
      <StatusCard title={`You already have ${product.name} 🎉`} >
      <p className="text-sm text-slate-500 mb-6" >Your access is active. Continue studying from your dashboard.</p>
      <Link to={`/home/${product.unlocks_class}`}
      className={PRIMARY_BUTTON} >Go to dashboard
      </Link>
      </StatusCard>
    );
  }

  return(
    <div className="min-h-screen bg-slate-50" >
  <Helmet>
    <title>Payment | MarksBooster</title>
  </Helmet>

  {/* Header */}
  <header className="bg-white border-b border-slate-200" >
     <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between " >
      <Link to="/" className="text-xl font-bold tracking-tight" >
      <span className="text-blue-900" >Marks</span>
      <span className="text-blue-400" >Booster</span>
      </Link>
      <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-700" >
       <ShieldCheck size={18} /> Secure checkout
      </span>
     </div>
  </header>

  <main className="max-w-5xl mx-auto px-4 pt-6 pb-40 md:py-10" >
    <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-700 mb-4" >
    <ArrowLeft size={16} /> Back
    </Link>  
    <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6" >Order Summary</h1>

    <div className="grid gap-6 md:grid-cols-[1fr_360px] items-start" >
      <OrderSummary product={product} email={session?.user?.email} onLogout={handleLogout} />
      <PaySummary product={product} onPay={handlePay} paying={paying} payMessage={payMessage} />
    </div>  
    
    <p className="text-center text-sm text-slate-500 mt-10" >
    Need help? Email{" "}
    <a href="mailto:support@marksbooster.com" className="font-medium text-blue-600 hover:underline" >
      support@marksbooster.com
    </a>
    </p>
  </main>
    </div>
  );

}