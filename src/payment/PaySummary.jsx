import { Link } from "react-router-dom";
import { Lock, ShieldCheck, Zap } from "lucide-react";

const BUTTON = 
" font-semibold rounded-xl bg-blue-600 enabled:hover:bg-blue-700 text-white shadow-md shadow-blue-200 disabled:bg-slate-300 disabled:text-slate-600 disabled:shadow-none disabled:cursor-not-allowed ";

function Policies(){
  return(
    <p className="text-xs text-slate-500 text-center leading-relaxed" >
      Non-refundable except as in our {" "}
      <Link to="/refund-policy" className="underline hover:text-slate-700" > Refund Policy</Link>.
      By paying you agree to our { " "}
    <Link to="/terms" className="underline hover:text-slate-700" >Terms</Link>.
    </p>
  );
}

export default function PaySummary({ product, onPay, paying, payMessage }){
  const price = Number(product.price).toLocaleString("en-IN");
    const payLabel = paying ? "Opening payment…" : `Pay ₹${price}`;
  return(
  <>
  {/* Desktop: card on the right */}
  <aside className="hidden md:block md:sticky md:top-6 bg-white rounded-2xl 
  border border-slate-200 shadow-sm p-6" >
  <h2 className="text-lg font-bold text-slate-900 mb-4" >Payment Summary</h2>

  <div className="space-y-3 text-sm" >
    <div className="flex justify-between text-slate-600" >
      <span>Price (1 item) </span>
      <span> ₹{price} </span>
    </div>

    <div className="flex justify-between items-center border-t border-slate-200 pt-3" >
      <span className="text-base font-bold text-slate-900" >Total amount</span>
      <span className="text-2xl font-bold text-slate-900" >₹{price}</span>
    </div>
  </div>
  <p className="text-xs text-slate-500 mt-2 mb-5" >One-time payment · No auto-renewal</p>
  
    <button type="button" onClick={onPay} disabled={paying} className={`w-full py-3.5 text-base ${BUTTON}`} >{payLabel}</button>
  {payMessage && (
    <p role="alert" className="mt-3 text-sm text-red-600 text-center" >{payMessage}</p>
  )}

  <ul className="mt-5 space-y-2.5 text-sm text-slate-600" >
    <li className="flex items-center gap-2" ><ShieldCheck size={16}  className="text-emerald-600" />
    Secure payment by Razorpay
    </li>
    <li className="flex items-center gap-2" > <Zap size={16} className="text-amber-500"  />
    Instant access after payment
    </li>
    <li className="flex items-center gap-2" ><Lock size={16} className="text-blue-600" />
    UPI, cards, netbanking & wallets
    </li>
  </ul>

  <div className="border-t border-slate-200 mt-5 pt-4" >
    <Policies />
  </div>
  </aside>

  {/*Phone: bar stuck to the bottom */}
  <div className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] px-4 pt-3 pb-4 " >
    <div className="flex items-center gap-4" >
      <div className="shrink-0" >
        <p className="text-xl font-bold text-slate-900 leading-tight" >₹{price}</p>
        <p className="text-xs text-slate-500" >One-time payment </p>
      </div>
          <button type="button" onClick={onPay} disabled={paying} className={`flex-1 py-3 text-sm ${BUTTON}`} >
       {payLabel}
      </button> 
    </div>
        {payMessage && (
      <p role="alert" className="mt-2 text-sm text-red-600 text-center" >{payMessage}</p>
    )}
    <div className="mt-2" >
      <Policies />
    </div>
  </div>
  </> 
  );
} 