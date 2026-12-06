import { useParams } from "react-router-dom";
import { useState , useEffect } from "react";
import ImportantquestionsPaper from "./Importantquestion";
import { supabase } from "../../lib/supabase";
import Spinner from "../../Components/ui/Spinner";
import LoadError from "@/Components/ui/LoadError"; 

function ImportantquestionslistPage(){
    const {chapterSlug}  = useParams();

    const  [chapter , setChapter ] = useState(null);
    const [loadError , setloadError] = useState(false);
    const [retry , setRetry] = useState(0);
   
    const [loading , setLoading ] = useState(true);

    useEffect( () =>{
       
        let cancelled = false;

      async function loadchapter(){
  setLoading(true);
  setloadError(false);
  const { data, error } = await supabase
    .from("chapters")
    .select("title, important_questions(*)")
    .eq("slug", chapterSlug)
    .maybeSingle();





        if (cancelled) return;

         if (error) {
            console.log(error.message);
            setChapter(null);
            setloadError(true);
         }else{
            setChapter(data);
         }
         setLoading(false)
        }
         loadchapter();

         return() => {cancelled = true ;};
        },[chapterSlug , retry]);
            
        
   
     if(loading) return <Spinner /> ;
     if (loadError) return <LoadError onRetry={() => setRetry((r) => r +1 )} />

     if (!chapter ) {
      return (
         <div className="min-h-screen bg-slate-950 flex items-center justify-center px-6 " >
            <p className="text-slate-400 text-center" >No important question  for this chapter yet . check back soon .</p>
         </div>
      )
     }
    return <ImportantquestionsPaper title={chapter.title} questions={chapter.important_questions} />

}

export default ImportantquestionslistPage;
