import { useState } from "react";

function Faq(){
    const faqs = [ 
        {q: "Which boards are supported?", a: "Right now we support CBSE (NCERT syllabus). More boards may come later."},
        {q: "Can I access more than one class with one purchase?", a: "No - each purchase is for one class, so you only see content made for you. You can buy another class anytime."},
        {q: "Can I access MarksBooster on multiple devices?", a: "Yes. You can access your account from any supported device using your login credentials." } ,
        {q: "Who is MarksBooster designed for?", a: "MarksBooster is live for CBSE Class 8 and Class 9 students. More classes are coming soon."},
        {q:"What payment methods are accepted ?" , a:" we accept UPI , Paytm , PhonPe , NetBanking and all major debit/credit cards via Razorpay"}
     ];
     const [openFaq , setOpenFaq] = useState(null);
    return (
        <section className="max-w-3xl mx-auto px-5 md:px-8 py-14 md:py-20" >
            <p className="text-sm text-gray-500 uppercase tracking-widest text-center mb-2  " >FAQ</p>
            <h2 className="text-2xl md:3xl font-bold text-blue-900 text-center mb-10" >common question</h2>
            <div className="space-y-3" >
                {faqs.map((faq , i) => (
                    <div key={i} className="bg-white rounded-2xl border border-blue-100 overflow-hidden" >
                        <button onClick={() => setOpenFaq(openFaq ===i ? null:i) } className="w-full text-left px-6 py-4 flex items-center justify-between" >
                            <p className="text-sm font-semibold text-blue-900 pr-4" >{faq.q}</p>
                            <span className="text-blue-500 text-lg flex-shrink-0" >{openFaq=== i ? '-' : '+'}</span>
                        </button>
                        {openFaq ===i && (
                            <div className="px-6 pb-5">
                                <p>{faq.a}</p>
                            </div>
                        )}
                    </div>
                ) )}
            </div>
        </section>
    )
};
export default Faq;