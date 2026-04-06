import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Eye, EyeOff, Lock, User, AlertCircle, Info } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

export function SignIn() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!emailOrPhone || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    const result = signIn(emailOrPhone, password);
    setLoading(false);
    if (result.success) {
      toast.success("Welcome back!", { description: "You have signed in successfully." });
      navigate(redirect);
    } else {
      setError(result.error || "Sign in failed.");
    }
  };

  return (
    <div className="min-h-screen bg-[#EAEDED] flex flex-col items-center justify-center py-8 px-4">
      <Link to="/" className="mb-6">
        <span className="text-[#131921] text-3xl font-extrabold">shop</span>
        <span className="text-[#FF9900] text-3xl font-extrabold">zone</span>
      </Link>

      <div className="bg-white rounded-xl border border-gray-300 shadow-sm p-7 w-full max-w-sm">
        <h1 className="text-gray-900 text-2xl mb-5">Sign In</h1>

        {redirect === "/checkout" && (
          <div className="mb-4 bg-orange-50 border border-orange-200 rounded-lg p-3">
            <p className="text-sm text-orange-800">
              <strong>Sign in to continue</strong> — You need to be logged in to complete your purchase.
            </p>
          </div>
        )}

        {/* Demo credentials */}
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-2">
          <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
          <div className="text-xs text-blue-700 space-y-0.5">
            <p className="font-medium">Demo Credentials:</p>
            <p>Admin: <strong>admin@shopzone.in</strong> / Admin@123</p>
            <p className="text-[10px] text-blue-600 mt-1">💡 You can sign in with email or mobile number</p>
            <p>Or <Link to="/register" className="underline">register</Link> a new account</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-700 mb-1 block">Email or Mobile Number</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#FF9900] focus:ring-2 focus:ring-[#FF9900]/20 transition-all"
                placeholder="Email or 10-digit mobile number"
                autoComplete="username"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-700 mb-1 block">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-9 pr-10 py-2.5 text-sm outline-none focus:border-[#FF9900] focus:ring-2 focus:ring-[#FF9900]/20 transition-all"
                placeholder="Your password"
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-600 text-xs bg-red-50 border border-red-200 rounded-lg p-2.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#FF9900] hover:bg-[#e88b00] disabled:bg-[#FF9900]/60 text-[#131921] font-medium py-2.5 rounded-full transition-colors text-sm"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-xs text-gray-500 mt-4 text-center">
          By continuing, you agree to ShopZone's{" "}
          <a href="#" className="text-[#007185] hover:underline">Conditions of Use</a> and{" "}
          <a href="#" className="text-[#007185] hover:underline">Privacy Notice</a>.
        </p>

        <div className="border-t border-gray-200 mt-5 pt-5">
          <p className="text-center text-sm text-gray-700">
            New to ShopZone?{" "}
            <Link to={`/register${redirect !== "/" ? `?redirect=${redirect}` : ""}`} className="text-[#007185] hover:underline font-medium">
              Create your account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
