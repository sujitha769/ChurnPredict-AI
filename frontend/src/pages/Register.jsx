import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  BrainCircuit,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Register() {

  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {

    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {

      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {

      setError("Password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {

      setError("Password is too long.");
      return;
    }

    setLoading(true);

    try {

      await register(name, email, password);

      navigate("/login", { replace: true });

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Registration failed. Check your details."
      );

    } finally {

      setLoading(false);
    }
  };

  const inputClass =
    "w-full border border-slate-300 rounded-lg pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500";

  return (

    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">

      <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8">

        <BrainCircuit
          size={48}
          className="text-blue-600 mx-auto mb-4"
        />

        <h1 className="text-2xl font-bold text-center">
          Create Employee Account
        </h1>

        <p className="text-slate-500 text-center mt-2 mb-6">
          Get started with ChurnPredict AI
        </p>

        {error && (

          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
            {error}
          </div>

        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          <div>

            <label className="block text-sm font-medium mb-2">
              Full Name
            </label>

            <div className="relative">

              <User
                size={19}
                className="absolute left-3 top-3.5 text-slate-400"
              />

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                minLength={2}
                maxLength={100}
                required
                className={inputClass}
              />

            </div>

          </div>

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
                placeholder="Enter email"
                maxLength={150}
                required
                className={inputClass}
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
                placeholder="Minimum 8 characters"
                minLength={8}
                maxLength={72}
                required
                className={`${inputClass} pr-12`}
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

          <div>

            <label className="block text-sm font-medium mb-2">
              Confirm Password
            </label>

            <div className="relative">

              <Lock
                size={19}
                className="absolute left-3 top-3.5 text-slate-400"
              />

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                required
                className={inputClass}
              />

            </div>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg py-3 mt-2 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

        </form>

        <p className="text-center text-slate-500 mt-6">

          Already have an account?{" "}

          <Link
            to="/login"
            className="text-blue-600 font-semibold"
          >
            Sign In
          </Link>

        </p>

      </div>

    </div>
  );
}