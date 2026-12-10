
import {  BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase" ;
import Home from "./Components/home/Home";

import ScrollToTop from "./Components/home/ScrollToTop";
import ComingSoon from "./Pages/ComingSoon";

import DashboardPage from "./app/DashboardPage";
import SubjectlistPage from "./app/SubjectlistPage";
import ChapterlistPage from "./app/ChapterlistPage";
import Signup from "./auth/Signup";
import Login from "./auth/Login";
import { AuthContext } from "./context/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";
import Studytimer from "./Features/Studytimer";

import PurchaseRoute from "./auth/PurchaseRoute";
import ToolLeaf from "./app/ToolLeaf";
import SyllabusTracker from "./Features/Syllabustracker/Syllabustracker";
import NotFound from "./Pages/NotFound";

import DashboardRedirect from "./auth/DashboardRedirect";
import ForgotPassword from "./auth/ForgotPassword";
import ResetPassword from "./auth/ResetPassword";
import VerifyEmail from "./auth/VerifyEmail";
import Contact from "./Pages/Legal/Contact";
import RefundPolicy from "./Pages/Legal/RefundPolicy";
import ShippingPolicy from "./Pages/Legal/ShippingPolicy";
import Terms from "./Pages/Legal/Terms";
import Privacy from "./Pages/Legal/Privacy";
import About from "./Pages/Legal/About";
import PaymentPage from "./payment/PaymentPage";







function App() {
  const [session , setSession] = useState(null);
  const [authLoading , setAuthLoading] = useState(true);
  const [unlockedClasses , setUnlockedClasses] = useState(null);
    const [purchasesVersion, setPurchasesVersion] = useState(0);
    const userId = session?.user?.id;


  useEffect(() => {
  



     async function checkSession() {
      const { data , error } = await supabase.auth.getSession();
      if (error) {
        console.log("Session check failed" , error.message);
        setAuthLoading(false);
        return;
      }
      setSession(data.session);
     

      setAuthLoading(false);
    } 
    checkSession();

    const {data} = supabase.auth.onAuthStateChange((event , session) => {
      setSession(session);
     
      setAuthLoading(false);
    });

    return () => {data.subscription.unsubscribe()}
     } 
      , [] );
      
  useEffect(() => {
    let cancelled = false;

    async function loadUnlockedClasses(){
      setUnlockedClasses(null);
      if (!userId) return;

            // Same rule as has_class_access: no end date, or an end date in the future
      const now = new Date().toISOString();

      const { data : rows , error } = await supabase
      .from("purchases")
      .select("products(unlocks_class)")
      .eq("payment_status" , "completed")
      .or(`expires_at.is.null,expires_at.gt.${now}`);
      if (cancelled) return;

      if (error){
        console.error(error);
        setUnlockedClasses([]);
        return;
      }

      setUnlockedClasses(rows.filter((row) => row.products !== null).map((row) => row.products.unlocks_class));
    }

    loadUnlockedClasses();
    return () => { cancelled = true; };
    }, [userId, purchasesVersion]);

  // After a payment: add 1 to the number, so the effect above loads purchases again
  function refreshPurchases(){
    setPurchasesVersion((version) => version + 1);
  }


      
      
      
  return (
        <AuthContext.Provider value={{session , authLoading , unlockedClasses, refreshPurchases }}>
    <div>
  <BrowserRouter>
   < ScrollToTop />
    <Routes>
     <Route path="/" element={<Home />} />    
     <Route path="/ComingSoon" element={< ComingSoon />} />
     <Route path="/home/:classId"  element={ <ProtectedRoute> <PurchaseRoute > <DashboardPage /></PurchaseRoute> </ProtectedRoute> } />
     <Route path="/home/:classId/:tool" element={<ProtectedRoute><PurchaseRoute > <SubjectlistPage /></PurchaseRoute ></ProtectedRoute> } />
      <Route path="/home/:classId/:tool/:subject" element={<ProtectedRoute><PurchaseRoute ><ChapterlistPage /></ PurchaseRoute ></ProtectedRoute>} />
      <Route path="/home/:classId/:tool/:subject/:chapterSlug" element={<ProtectedRoute><PurchaseRoute ><ToolLeaf /></ PurchaseRoute ></ProtectedRoute>} />
     
      <Route path="/timer" element = {<Studytimer/>} />
      <Route path="/tracker" element = {<SyllabusTracker/>} />
      <Route path="/syllabus" element = {<SyllabusTracker/>} />
      <Route path="/dashboard" element = {<ProtectedRoute> <DashboardRedirect /> </ProtectedRoute>} />

      <Route path="/payment/:productCode" element = {<ProtectedRoute> < PaymentPage /> </ProtectedRoute> } />
      
      <Route path="*" element={< NotFound />} />
      
      {/* Authentication*/}
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail/>} />
       <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login/>} />

      {/* Legal pages - , no login*/}
      <Route path="/contact" element={<Contact />} />
      <Route path="/refund-policy" element={<RefundPolicy />} />
      <Route path="/shipping-policy" element={<ShippingPolicy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/about" element={<About/>} />

      


      
      
    
     
     
    </Routes> 
    </BrowserRouter>

    
    </div>
    </AuthContext.Provider>
  )
}

export default App;
