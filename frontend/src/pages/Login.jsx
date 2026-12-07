import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  BrainCircuit,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Login() {

  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      await login(email, password);

      navigate("/dashboard", { replace: true });

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Login failed. Check your credentials."
      );

    } finally {

      setLoading(false);
    }
  };

  return (

    <div className="min-h-screen flex">

      {/* Left Branding Section */}

      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 text-white p-16 flex-col justify-center">

        <div className="max-w-lg">

          <BrainCircuit
            size={65}
            className="text-blue-400 mb-6"
          />

          <h1 className="text-5xl font-bold">
            ChurnPredict AI
          </h1>

          <p className="text-slate-400 text-lg mt-5 leading-relaxed">
            Predict customer churn, improve customer
            retention and make smarter business decisions.
          </p>

          <div className="space-y-5 mt-10">

            {[
              "AI-powered churn predictions",
              "Customer intelligence and management",
              "Real-time analytics dashboard",
              "Smart customer retention insights"
            ].map((feature) => (

              <div
                key={feature}
                className="flex items-center gap-3"
              >

                <CheckCircle2 className="text-blue-400" />

                <span className="text-slate-200">
                  {feature}
                </span>

              </div>
            ))}

          </div>

        </div>

      </div>

      {/* Right Login Section */}

      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white p-8">

        <div className="w-full max-w-md">

          <BrainCircuit
            size={42}
            className="text-blue-600 mb-6 lg:hidden"
          />

          <h2 className="text-3xl font-bold text-slate-900">
            Welcome back
          </h2>

          <p className="text-slate-500 mt-2 mb-8">
            Sign in to your employee account
          </p>

          {error && (

            <div className="bg-red-50 text-red-600 border border-red-200 rounded-lg p-3 mb-5">
              {error}
            </div>

          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            <div>

              <label className="block text-sm font-medium mb-2">
                Email Address
              </label>

              <div className="relative">

                <Mail
                  size={19}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="employee@gmail.com"
                  required
                  className="w-full border border-slate-300 rounded-lg pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>

            </div>

            <div>

              <label className="block text-sm font-medium mb-2">
                Password
              </label>

              <div className="relative">

                <Lock
                  size={19}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full border border-slate-300 rounded-lg pl-11 pr-12 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-400"
                >

                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />
                  }

                </button>

              </div>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
            >

              {loading ? "Signing in..." : "Sign In"}

              {!loading && <ArrowRight size={19} />}

            </button>

          </form>

          <p className="text-center text-slate-500 mt-7">

            New employee?{" "}

            <Link
              to="/register"
              className="text-blue-600 font-semibold"
            >
              Create account
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}