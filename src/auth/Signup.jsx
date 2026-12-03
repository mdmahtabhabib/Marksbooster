import { useState } from "react";
import { supabase } from "../lib/supabase";
import { Link, useNavigate, useLocation } from "react-router-dom";
import GoogleButton from "./GoogleButton";
import OrDivider from "@/Components/ui/OrDivider";
import NoIndex from "@/Components/ui/NoIndex";







export default function Signup() {
    const [name , SetName] = useState("");
    const [email, setEmail] = useState("") ;
const [password, setPassword] = useState("");
const [message , setMessage] = useState("");
const [isError , setIsError] = useState(false);
const [loading , setLoading] = useState(false);
const [confirmPassword , setConfirmPassword] = useState("");
const [alreadyRegistered, setAlreadyRegistered ] = useState(false);
const navigate = useNavigate();
const location = useLocation();
const from = location.state?.from?.pathname || "/dashboard" ;
 async function handleSubmit(e){
    e.preventDefault();
    setAlreadyRegistered(false);
    if (password !== confirmPassword) {
        setIsError(true);
        setMessage("Passwords do not match");
        return;
    }

     setLoading(true);

    const {data, error } = await supabase.auth.signUp({
        email , 
        password,
        options:{
            data:{
                full_name:name,
            },
            emailRedirectTo: `${window.location.origin}/dashboard`,
        },
        
    });

    setLoading(false);

    if (error) {
        console.log("Signup failed" , error );
        setIsError(true);
        setMessage(error.message)

    }
    else if (data.user?.identities?.length ===0){
    setIsError(true);
    setMessage("This email is already registered. ");
    setAlreadyRegistered(true);
    }else {
       
        setIsError(false);
                  navigate("/verify-email", { state: { email , from: location.state?.from } });

    };
    
};

    return (
        <>
        <NoIndex />
        
        <div className="min-h-screen bg-gradient-to-b from-blue-100 to-slate-50 flex flex-col items-center justify-center px-4 py-10 " >
          
            {/*logo same as nav*/}
            <Link to="/" className="text-2xl font-bold tracking-tight mb-6" >
            <span className="text-blue-900" >Marks</span>
            <span className="text-blue-400" >Booster</span>
            </Link>  
             
             {/*Card */}
             <div className="w-full max-w-md bg-white border border-blue-100 rounded-2xl shadow-md p-6 sm:p-8" >
                <h1 className="text-xl sm:text-2xl font-bold text-blue-900 text-center" >Create your account</h1>
                <p className="text-sm text-gray-500 text-center mt-1 mb-6" >
                    Start studying smarter - everything in one place
                </p>
           <form onSubmit={handleSubmit} className="flex flex-col gap-4" >

            <div className="flex flex-col gap-1.5" >
                <label htmlFor="name" className="text-sm font-semibold text-slate-700" >Name</label>
            <input id="name" required value={name} type="text" placeholder="virat kohli" onChange={(e) =>{SetName(e.target.value)}}
            className="border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-100 transition-all" />
            </div>

            <div className="flex flex-col gap-1.5" >
                <label htmlFor="email" className="text-sm font-semibold text-slate-700" >Email</label>
            <input id="email" required value={email} type="email" placeholder="you@gmail.com" onChange={(e) =>{setEmail(e.target.value)}}
            className="border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-100 transition-all" />
            </div>
            
            <div className="flex flex-col gap-1.5" >
                <label htmlFor="password" className="text-sm font-semibold text-slate-700" >Password</label>
            <input id="password" required minLength={6}  value={password} placeholder="At least 6 characters"  type="password" onChange={(e) =>{setPassword(e.target.value)}}
             className="border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-100 transition-all"/>
            </div>
            <div className="flex flex-col gap-1.5">
                <label htmlFor="confirmPassword" className="text-sm font-semibold text-slate-700">Confirm Password</label>
            <input id="confirmPassword" required value={confirmPassword}  type="password" placeholder="Re-enter password" onChange={(e) => {setConfirmPassword(e.target.value)}}
              className="border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-100 transition-all"/>
            </div>
            <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-xl mt-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" >{loading ? "Signing Up" : " Sign Up"}</button>
            
           </form>
           {message && (
            <p className={`mt-4 text-sm text-center font-medium  ${ isError ? "text-red-600" : "text-emerald-600"}` } >{message}</p>
           )}

           {alreadyRegistered && (
            <p className="mt-2 text-sm text-center text-gray-600" >
            <Link to="/login" state={location.state} className="text-blue-600 font-semibold hover:text-blue-700" >Log in instead</Link>
            {" "}or use Continue with Google below
            </p>
           )}

             <OrDivider />
                   <GoogleButton redirectPath={from} />

           <p className="text-sm text-gray-500 text-center mt-6" >
            Already have an account?{ " "}
            <Link to="/login" state={location.state} className="text-blue-600 font-semibold hover:text-blue-700" >
            Log in
            </Link>
           </p>
           </div>
        </div>
   </> );
}