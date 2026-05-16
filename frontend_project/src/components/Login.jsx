import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { LogIn, User, Lock, AlertCircle, LayoutDashboard } from "lucide-react";
import axios from "axios"; // 1. Import Axios

function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false); // Add loading state

  const handleSubmit = async (e) => { // 2. Make function async
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Please enter both username and password");
      return;
    }

    setLoading(true);

    try {
      // 3. POST request to your Express server
      const response = await axios.post("http://localhost:5000/auth/login", {
        username,
        password,
      });

      // 4. Store the real JWT token and username
      localStorage.setItem("authToken", response.data.token);
      localStorage.setItem("user", username);

      // Redirect to dashboard
      navigate("/dashboard");
      
      // reload ensures global state/protected routes catch the new token
      window.location.reload();
      
    } catch (err) {
      // 5. Handle login failures (e.g., 401 Unauthorized)
      setError(err.response?.data?.error || "Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 overflow-hidden">
        
        {/* Header Branding */}
        <div className="bg-slate-900 p-8 text-center text-white">
          <div className="inline-flex p-3 bg-green-500/20 rounded-2xl mb-4">
            <LayoutDashboard className="text-green-400" size={32} />
          </div>
          <h1 className="text-xl font-black uppercase tracking-widest">
            Stock <span className="text-green-500">Inventory</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1 font-semibold uppercase tracking-tighter">
            Management System v2.0
          </p>
        </div>

        <div className="p-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-slate-800">Welcome Back</h2>
            <p className="text-slate-500 text-sm">Login to manage your warehouse</p>
          </div>

          {/* Inline Error Message */}
          {error && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 text-amber-700 px-4 py-3 rounded-xl text-sm mb-6 animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={18} />
              <span className="font-semibold">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username Field */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <User size={14} /> Username
              </label>
              <input 
                type="text" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:bg-white outline-none transition-all placeholder:text-slate-300" 
                placeholder="Enter your username"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Lock size={14} /> Password
              </label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:bg-white outline-none transition-all placeholder:text-slate-300" 
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className={`group w-full ${loading ? 'bg-slate-400' : 'bg-green-700 hover:bg-green-800'} text-white font-bold py-4 rounded-2xl shadow-lg shadow-green-900/20 transition-all transform active:scale-95 flex items-center justify-center gap-2 mt-2`}
            >
              {loading ? "Verifying..." : "Sign In"}
              {!loading && <LogIn size={18} className="group-hover:translate-x-1 transition-transform" />}
            </button>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-100"></span>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-400 font-bold tracking-widest">New here?</span>
              </div>
            </div>

            <Link 
              to="/register" 
              className="w-full flex items-center justify-center gap-2 py-3 border-2 border-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-50 hover:border-slate-200 transition-all text-sm"
            >
              Create New Account
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;