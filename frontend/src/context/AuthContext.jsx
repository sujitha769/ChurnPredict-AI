import { createContext, useContext, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const [employee, setEmployee] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("employee"));
    } catch {
      return null;
    }
  });

  const login = async (email, password) => {

    const response = await api.post("/auth/login", {
      email,
      password
    });

    const data = response.data;

    const employeeData = {
      id: data.employee_id,
      name: data.name,
      email: data.email
    };

    localStorage.setItem("token", data.access_token);

    localStorage.setItem(
      "employee",
      JSON.stringify(employeeData)
    );

    setToken(data.access_token);
    setEmployee(employeeData);

    return data;
  };

  const register = async (name, email, password) => {

    const response = await api.post("/auth/register", {
      name,
      email,
      password
    });

    return response.data;
  };

  const logout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("employee");

    setToken(null);
    setEmployee(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        employee,
        login,
        register,
        logout,
        isAuthenticated: Boolean(token)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}