import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function ProtectedRoute({ children }) {

  const { token, logout } = useAuth();

  const [verifiedToken, setVerifiedToken] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {

    if (!token) return;

    let active = true;

    api.get("/auth/me")
      .then(() => {

        if (active) {
          setVerifiedToken(token);
          setError("");
        }

      })
      .catch((err) => {

        if (!active) return;

        if (err.response?.status === 401) {
          logout();
        } else {
          setError("Unable to verify session. Please refresh.");
        }

      });

    return () => {
      active = false;
    };

  }, [token, logout]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (error) {

    return (
      <div className="min-h-screen flex items-center justify-center text-red-600">
        {error}
      </div>
    );
  }

  if (verifiedToken !== token) {

    return (
      <div className="min-h-screen flex items-center justify-center">
        Verifying session...
      </div>
    );
  }

  return children;
}