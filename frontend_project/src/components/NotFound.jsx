import { Link } from 'react-router-dom';
import { FileQuestion, Home, ArrowLeft } from 'lucide-react';

function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-6 text-center">
      {/* Icon with a subtle pulse effect */}
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-green-100 rounded-full blur-2xl opacity-40 animate-pulse"></div>
        <div className="relative bg-white p-6 rounded-3xl shadow-xl border border-slate-100">
          <FileQuestion size={80} className="text-green-800" strokeWidth={1.5} />
        </div>
      </div>

      {/* Text Content */}
      <h1 className="text-8xl font-black text-slate-200 mb-2">404</h1>
      <h2 className="text-3xl font-bold text-slate-800 mb-4">
        Oops! Page Not Found
      </h2>
      <p className="text-slate-500 max-w-md mx-auto mb-10 leading-relaxed">
        The inventory item or page you are looking for seems to have been moved 
        or deleted from the system. Let's get you back on track.
      </p>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 bg-green-800 hover:bg-green-900 text-white px-8 py-3 rounded-xl font-bold shadow-lg transition-all transform hover:scale-105 active:scale-95"
        >
          <Home size={18} />
          Back to Dashboard
        </Link>
        
        <button 
          onClick={() => window.history.back()}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-bold px-6 py-3 transition-colors"
        >
          <ArrowLeft size={18} />
          Go Back
        </button>
      </div>

      {/* Subtle Bottom Decoration */}
      <div className="mt-16 flex gap-2">
        <div className="w-2 h-2 rounded-full bg-slate-200"></div>
        <div className="w-8 h-2 rounded-full bg-green-800"></div>
        <div className="w-2 h-2 rounded-full bg-slate-200"></div>
      </div>
    </div>
  );
}

export default NotFound;