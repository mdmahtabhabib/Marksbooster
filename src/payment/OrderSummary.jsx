import { Check, FileText , HelpCircle, Layers, ListChecks } from "lucide-react" ;

const ITEMS = [
  { icon: Layers, title: "Flashcards", text: "Quick revision for every chapter"  },
  { icon: FileText, title: "Short Notes", text: "A whole chapter on one page"} ,
  { icon: ListChecks, title : "Concept Check" , text: "MCQs to check if you're exam ready"},
  { icon: HelpCircle, title: "Important Questions", text: "Exam oriented, all question types"}
];

export default function OrderSummary({ product, email, onLogout}){
  const price = Number(product.price).toLocaleString("en-IN");
  const validTill = new Date(product.access_until).toLocaleString( "en-IN",{
   day: "numeric",
   month: "long" ,
   year : "numeric",
   timeZone : "Asia/Kolkata", 
  });

  // "Class9" -> CLASS / 9, "neet" -> COURSE / NEET
  const isClass = product.unlocks_class.startsWith("class");
  const tileLabel = isClass ? "CLASS" : "COURSE" ;
  const tileValue = isClass ? product.unlocks_class.replace("class" , "") :
  product.unlocks_class.toUpperCase();

  return(
    <div className="space-y-6" > 
    {/* Course */}
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6" >
      <h2 className="text-lg font-bold text-slate-900 mb-4" >Your course</h2>
      <div className="flex items-center gap-4" > 
        <div className="w-20 h-20 md:w-24 md:h-24 shrink-0 rounded-xl bg-gradient-to-br from-blue-500 to-blue-800 text-white flex flex-col items-center justify-center" >
          <span className="text-[10px] font-semibold tracking-widest opacity-90" >{tileLabel}</span>
          <span className={`font-bold leading-none mt-1 ${isClass ? "text-4xl" : "text-lg"}`} >{tileValue}</span>
        </div>
        <div>
          <p className="text-base md:text-lg font-semibold text-slate-900" >{product.name}</p>
          <p className="text-sm text-slate-500 mt-1" >Full access · Valid till {validTill}</p>
          <p className="text-xl font-bold text-slate-900 mt-2" >₹{price}</p>
        </div>
      </div>
    </section>

    {/* what's included */}
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6" >
      <h2 className="text-lg font-bold text-slate-900 mb-4" >What's included </h2>
      <ul className="grid gap-4 sm:grid-cols-2" >
        {ITEMS.map(( {icon: Icon, title, text} ) => (
          <li key={title} className="flex gap-3" >
            <div className="w-10 h-10 shrink-0 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center" >
             <Icon size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900" >{title}</p>
              <p className="text-xs text-slate-500 mt-0.5" >{text}</p>
            </div>

          </li>
        ))}
      </ul>
      <p className="flex items-center gap-2 text-sm text-slate-600 mt-5 pt-4 border-t border-slate-100" >
        <Check size={16} className="text-emerald-600" /> All subjects and chapters of your class
      </p>
    </section>
  
  {/* Account */}
  <section className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 flex items-center justify-between gap-4" >
    <div className="min-w-0" >
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500" >Buying as</p>
      <p className="text-sm font-semibold text-slate-900 break-all mt-1" >{email}</p>
    </div>
    <button type="button" onClick={onLogout} className="shrink-0 text-sm font-semibold
    text-blue-600 hover:text-blue-800 cursor-pointer">Switch account</button>
  </section>

    </div>
  );
}