import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Eye, EyeOff, Lock, Mail, User, Phone, AlertCircle, CheckCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  };

  const strength = passwordStrength(form.password);
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][strength];
  const strengthColor = ["", "bg-red-500", "bg-yellow-500", "bg-blue-500", "bg-green-500"][strength];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email || !form.password) {
      setError("Please fill in all required fields.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    const result = register(form.name, form.email, form.password, form.phone);
    setLoading(false);
    if (result.success) {
      toast.success("Account created!", { description: `Welcome to ShopZone, ${form.name.split(" ")[0]}!` });
      navigate(redirect);
    } else {
      setError(result.error || "Registration failed.");
    }
  };

  const update = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="min-h-screen bg-[#EAEDED] flex flex-col items-center justify-center py-8 px-4">
      <Link to="/" className="mb-6">
        <span className="text-[#131921] text-3xl font-extrabold">shop</span>
        <span className="text-[#FF9900] text-3xl font-extrabold">zone</span>
      </Link>

      <div className="bg-white rounded-xl border border-gray-300 shadow-sm p-7 w-full max-w-sm">
        <h1 className="text-gray-900 text-2xl mb-5">Create Account</h1>

        {redirect === "/checkout" && (
          <div className="mb-4 bg-orange-50 border border-orange-200 rounded-lg p-3">
            <p className="text-sm text-orange-800">
              <strong>Create account to continue</strong> — Register to complete your purchase and track orders.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-sm text-gray-700 mb-1 block">Your name <span className="text-red-500">*</span></label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#FF9900] focus:ring-2 focus:ring-[#FF9900]/20 transition-all"
                placeholder="First and last name"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-700 mb-1 block">Email address <span className="text-red-500">*</span></label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#FF9900] focus:ring-2 focus:ring-[#FF9900]/20 transition-all"
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-700 mb-1 block">Mobile number <span className="text-gray-400 text-xs">(recommended for sign-in)</span></label>
            <div className="relative flex">
              <span className="border border-r-0 border-gray-300 rounded-l-lg px-3 py-2.5 text-sm bg-gray-50 text-gray-500 shrink-0">+91</span>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  update("phone", value);
                }}
                className="flex-1 border border-gray-300 rounded-r-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF9900] focus:ring-2 focus:ring-[#FF9900]/20 transition-all"
                placeholder="9876543210"
                maxLength={10}
              />
            </div>
            {form.phone && form.phone.length === 10 && (
              <p className="text-xs text-green-600 mt-1">✓ You can use this number to sign in</p>
            )}
          </div>

          <div>
            <label className="text-sm text-gray-700 mb-1 block">Password <span className="text-red-500">*</span></label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-9 pr-10 py-2.5 text-sm outline-none focus:border-[#FF9900] focus:ring-2 focus:ring-[#FF9900]/20 transition-all"
                placeholder="At least 6 characters"
                autoComplete="new-password"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {form.password && (
              <div className="mt-1.5 space-y-1">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= strength ? strengthColor : "bg-gray-200"}`} />
                  ))}
                </div>
                <p className={`text-xs ${strength >= 3 ? "text-green-600" : strength >= 2 ? "text-blue-600" : "text-red-500"}`}>
                  {strengthLabel} password
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="text-sm text-gray-700 mb-1 block">Re-enter password <span className="text-red-500">*</span></label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={(e) => update("confirmPassword", e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-9 pr-10 py-2.5 text-sm outline-none focus:border-[#FF9900] focus:ring-2 focus:ring-[#FF9900]/20 transition-all"
                placeholder="Re-enter password"
                autoComplete="new-password"
              />
              {form.confirmPassword && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {form.password === form.confirmPassword
                    ? <CheckCircle className="h-4 w-4 text-green-500" />
                    : <AlertCircle className="h-4 w-4 text-red-400" />
                  }
                </div>
              )}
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
            className="w-full bg-[#FF9900] hover:bg-[#e88b00] disabled:bg-[#FF9900]/60 text-[#131921] font-medium py-2.5 rounded-full transition-colors text-sm mt-1"
          >
            {loading ? "Creating account..." : "Create your ShopZone account"}
          </button>
        </form>

        <div className="mt-4 space-y-2">
          <p className="text-xs text-gray-500 text-center">
            By creating an account, you agree to ShopZone's{" "}
            <a href="#" className="text-[#007185] hover:underline">Conditions of Use</a> and{" "}
            <a href="#" className="text-[#007185] hover:underline">Privacy Notice</a>.
          </p>
          <p className="text-xs text-blue-600 text-center bg-blue-50 rounded p-2">
            💡 After registration, sign in using your email or mobile number
          </p>
        </div>

        <div className="border-t border-gray-200 mt-5 pt-5">
          <p className="text-center text-sm text-gray-700">
            Already have an account?{" "}
            <Link to={`/signin${redirect !== "/" ? `?redirect=${redirect}` : ""}`} className="text-[#007185] hover:underline font-medium">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
