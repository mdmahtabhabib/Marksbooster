export default function LoadError({ onRetry}){
    return(
     <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 px-6" >
     <p className="text-slate-300 text-center" >Couldn't load this chapter. check your internet and try again.</p>
     <button type="button" onClick={onRetry}
     className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer" >
     Try again
     </button>
     </div>
    );
}