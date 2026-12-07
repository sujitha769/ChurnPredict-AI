import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BrainCircuit,
  LayoutDashboard,
  Users,
  UserPlus,
  History,
  LogOut,
  Menu,
  X,
  ChevronDown
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function MainLayout() {
  const { employee, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "Customers",
      path: "/customers",
      icon: Users
    },
    {
      name: "Add Customer",
      path: "/customers/add",
      icon: UserPlus
    },
    {
      name: "Prediction History",
      path: "/predictions",
      icon: History
    }
  ];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Mobile Overlay */}

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}

      <aside className={`fixed top-0 left-0 h-screen w-64
        bg-slate-900 text-white z-40 flex flex-col
        transition-transform
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}>

        <div className="p-6 border-b border-slate-800">

          <div className="flex items-center gap-3">

            <BrainCircuit
              size={34}
              className="text-blue-400"
            />

            <div>
              <h1 className="text-xl font-bold">
                ChurnPredict
              </h1>

              <p className="text-xs text-blue-400">
                AI CUSTOMER INTELLIGENCE
              </p>
            </div>

            <button
              className="lg:hidden ml-auto"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
            >
              <X size={20} />
            </button>

          </div>

        </div>

        <div className="px-5 pt-7 pb-3 text-xs
          font-semibold tracking-wider text-slate-500">

          WORKSPACE

        </div>

        <nav className="flex-1 px-3 space-y-2">

          {menuItems.map((item) => (

            <NavLink
              key={item.path}
              to={item.path}
              end
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3
                rounded-lg text-sm font-medium transition
                ${isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"}`
              }
            >

              <item.icon size={20} />
              {item.name}

            </NavLink>

          ))}

        </nav>

        <div className="p-4 border-t border-slate-800">

          <div className="bg-slate-800 rounded-xl p-4 mb-4">

            <div className="flex items-center gap-2
              text-green-400 text-sm">

              <span className="w-2 h-2 rounded-full
                bg-green-400" />

              AI Prediction System

            </div>

            <p className="text-xs text-slate-400 mt-2">
              Logistic Regression Model
            </p>

          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full
              px-4 py-3 text-slate-300
              hover:bg-red-500/10 hover:text-red-400
              rounded-lg"
          >

            <LogOut size={20} />
            Logout

          </button>

        </div>

      </aside>

      {/* Main Content */}

      <div className="lg:ml-64">

        <header className="sticky top-0 z-20 bg-white
          border-b border-slate-200 px-6 py-4
          flex items-center justify-between">

          <div className="flex items-center gap-3">

            <button
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu />
            </button>

            <div>
              <h2 className="font-semibold text-slate-800">
                Employee Workspace
              </h2>

              <p className="text-xs text-slate-500">
                Customer Retention Management
              </p>
            </div>

          </div>

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-full
              bg-blue-100 text-blue-700 flex
              items-center justify-center font-bold">

              {employee?.name?.charAt(0).toUpperCase() || "E"}

            </div>

            <div className="hidden sm:block">

              <p className="font-semibold text-sm">
                {employee?.name || "Employee"}
              </p>

              <p className="text-xs text-slate-500">
                Employee
              </p>

            </div>

          </div>

        </header>

        <main className="p-4 md:p-7">
          <Outlet />
        </main>

      </div>

    </div>
  );
}