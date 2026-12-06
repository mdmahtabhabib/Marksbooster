import { useParams } from "react-router-dom";
import { useState , useEffect } from "react";
import Conceptcheck from "./Conceptcheck";
import { supabase } from "../../lib/supabase";
import Spinner from "../../Components/ui/Spinner";
import LoadError from "@/Components/ui/LoadError";

function ConceptchecklistPage(){
    const {chapterSlug}  = useParams();

    const  [chapter , setChapter ] = useState(null);
    const [loading , setLoading ] = useState(true);
    const [loadError , setLoadError] = useState(false);
    const [retry , setRetry] = useState(0);
    useEffect( () =>{
       
        let cancelled = false;

        async function loadchapter(){
         setLoading(true);
         setLoadError(false);
                  const {data , error } = await supabase
         .from("chapters")
         .select("title, mcqs(*)")
         .eq("slug", chapterSlug)
         .order("position", { referencedTable: "mcqs" })
         .maybeSingle();




        if (cancelled) return;

         if (error) {
            console.log(error.message);
            setLoadError(true);
            setChapter(null);
         }else{
            setChapter(data);
         }
         setLoading(false)
        }
         loadchapter();

         return() => {cancelled = true ;};
        },[chapterSlug , retry]);
            
        
   
     if(loading) return <Spinner /> ;
     if (loadError) return <LoadError onRetry={() => setRetry((r) => r + 1)} />

     if (!chapter ) {
      return (
         <div className="min-h-screen bg-slate-950 flex items-center justify-center px-6 " >
            <p className="text-slate-400 text-center" >No mcq  for this chapter yet . check back soon .</p>
         </div>
      )
     }
    return( <Conceptcheck title={chapter.title} mcqs={chapter.mcqs} />)

}

export default ConceptchecklistPage;
