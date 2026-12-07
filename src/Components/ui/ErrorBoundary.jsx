import { Component } from "react";

export default class ErrorBoundary extends Component {
state = {hasError: false };

static getDerivedStateFromError(){
    return{ hasError: true };
}

componentDidCatch(error, info){
    console.error("App crashed" , error , info.componentStack)
}
render(){
if(this.state.hasError){
    return(
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 px-6" >
          <p className="text-slate-300 text-center" >Something went wrong. Please reload the page</p>
          <button type="button" onClick={() => window.location.reload()}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer" >
            Reload
          </button>
          <a href="/" className="text-sm text-slate-400 underline">Go to home</a>
        </div>
    );
}

    return this.props.children;
}
}