import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { UserPlus, User, Lock, ShieldCheck, AlertCircle, ArrowRight } from "lucide-react";
import axios from "axios"; // 1. Import Axios

function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false); // Add loading state
  const navigate = useNavigate();

  const handleSubmit = async (e) => { // 2. Make function async
    e.preventDefault();
    setError("");

    // Basic Validations
    if (!username || !password || !confirmPassword) {
      setError("All fields are required");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      // 3. Connect to your Express Server
      const response = await axios.post("http://localhost:5000/auth/register", {
        username: username,
        password: password
      });

      if (response.status === 201) {
        // Success! Redirect to login so they can sign in with their new account
        alert("Registration successful! Please login.");
        navigate('/'); 
      }
    } catch (err) {
      // 4. Handle Server Errors
      setError(err.response?.data?.error || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 overflow-hidden">
        
        {/* Header Decor */}
        <div className="bg-green-900 p-8 text-center text-white">
          <div className="inline-flex p-3 bg-white/10 rounded-2xl mb-4">
            <UserPlus size={32} />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tight">Create Account</h1>
          <p className="text-green-200/70 text-sm mt-1 font-medium">Stock Management System</p>
        </div>

        <div className="p-8">
          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm mb-6 animate-shake">
              <AlertCircle size={18} />
              <span className="font-semibold">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <User size={14} /> Username
              </label>
              <input 
                type="text" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:bg-white outline-none transition-all placeholder:text-slate-300" 
                placeholder="Choose a username"
                disabled={loading}
              />
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Lock size={14} /> Password
              </label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:bg-white outline-none transition-all placeholder:text-slate-300" 
                placeholder="Min. 6 characters"
                disabled={loading}
              />
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <ShieldCheck size={14} /> Confirm Password
              </label>
              <input 
                type="password" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:bg-white outline-none transition-all placeholder:text-slate-300" 
                placeholder="Repeat your password"
                disabled={loading}
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className={`group w-full ${loading ? 'bg-slate-400' : 'bg-green-900 hover:bg-green-800'} text-white font-bold py-4 rounded-2xl shadow-lg shadow-green-900/20 transition-all transform active:scale-95 flex items-center justify-center gap-2 mt-2`}
            >
              {loading ? "Creating Account..." : "Get Started"}
              {!loading && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
            </button>

            <p className="text-center text-sm font-semibold text-slate-500 mt-6">
              Already have an account?{" "}
              <Link to="/" className="text-green-800 hover:underline underline-offset-4">
                Login here
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;