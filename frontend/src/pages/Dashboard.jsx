import { useEffect, useState } from "react";
import {
  Users,
  UserMinus,
  AlertTriangle,
  Activity,
  RefreshCw,
  BrainCircuit,
  ArrowRight,
  BarChart3
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import RiskBadge from "../components/RiskBadge";


function StatCard({
  title,
  value,
  icon: Icon,
  color,
  description
}) {

  return (
    <div className="bg-white rounded-xl border
      border-slate-200 p-5 shadow-sm">

      <div className="flex items-center justify-between">

        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={22} />
        </div>

      </div>

      <h2 className="text-3xl font-bold mt-4">
        {value}
      </h2>

      <p className="text-xs text-slate-500 mt-2">
        {description}
      </p>

    </div>
  );
}


export default function Dashboard() {

  const { employee, logout } = useAuth();

  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [highRisk, setHighRisk] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {

    setLoading(true);
    setError("");

    try {

      const [summaryRes, recentRes, riskRes] =
        await Promise.all([

          api.get("/dashboard/summary"),

          api.get("/dashboard/recent-predictions"),

          api.get("/dashboard/high-risk-customers")

        ]);

      setSummary(summaryRes.data);
      setRecent(recentRes.data);
      setHighRisk(riskRes.data);

    } catch (err) {

      if (err.response?.status === 401) {
        logout();
        return;
      }

      setError("Unable to load dashboard data.");

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {

    return (
      <div className="min-h-[60vh] flex flex-col
        items-center justify-center gap-4">

        <RefreshCw
          className="animate-spin text-blue-600"
          size={35}
        />

        <p className="text-slate-500">
          Loading dashboard analytics...
        </p>

      </div>
    );
  }

  if (error) {

    return (
      <div className="bg-red-50 border border-red-200
        rounded-xl p-6 text-red-600">

        <p>{error}</p>

        <button
          onClick={fetchDashboard}
          className="mt-4 bg-red-600 text-white
            px-4 py-2 rounded-lg"
        >
          Try Again
        </button>

      </div>
    );
  }

  const riskData = [
    {
      name: "High Risk",
      value: summary.high_risk_customers,
      color: "#ef4444"
    },
    {
      name: "Medium Risk",
      value: summary.medium_risk_customers,
      color: "#f59e0b"
    },
    {
      name: "Low Risk",
      value: summary.low_risk_customers,
      color: "#22c55e"
    }
  ];

  const predictionData = [
    {
      name: "Churn",
      count: summary.churn_customers,
      color: "#ef4444"
    },
    {
      name: "No Churn",
      count: summary.no_churn_customers,
      color: "#3b82f6"
    },
    {
      name: "Not Evaluated",
      count: summary.unpredicted_customers,
      color: "#94a3b8"
    }
  ];

  return (

    <div className="space-y-7">

      {/* Welcome Section */}

      <div className="flex flex-wrap items-center
        justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            Analytics Dashboard
          </h1>

          <p className="text-slate-500 mt-2">
            Welcome, {employee?.name || "Employee"}.
            Monitor customer churn and retention risks.
          </p>

        </div>

        <button
          onClick={fetchDashboard}
          className="flex items-center gap-2 bg-white
            border border-slate-200 px-4 py-2.5
            rounded-lg hover:bg-slate-50"
        >

          <RefreshCw size={17} />
          Refresh Data

        </button>

      </div>

      {/* Statistics Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2
        xl:grid-cols-4 gap-5">

        <StatCard
          title="Total Customers"
          value={summary.total_customers}
          icon={Users}
          color="bg-blue-100 text-blue-600"
          description="Registered telecom customers"
        />

        <StatCard
          title="Predicted Churn"
          value={summary.churn_customers}
          icon={UserMinus}
          color="bg-red-100 text-red-600"
          description="Customers predicted to leave"
        />

        <StatCard
          title="High Risk Customers"
          value={summary.high_risk_customers}
          icon={AlertTriangle}
          color="bg-amber-100 text-amber-600"
          description="Require retention attention"
        />

        <StatCard
          title="Predicted Churn Rate"
          value={`${summary.churn_rate}%`}
          icon={Activity}
          color="bg-purple-100 text-purple-600"
          description="Among evaluated customers"
        />

      </div>

      {/* Prediction Coverage */}

      <div className="bg-gradient-to-r from-slate-900
        to-blue-900 rounded-xl p-6 text-white
        flex flex-wrap items-center justify-between gap-5">

        <div className="flex items-center gap-4">

          <div className="bg-white/10 p-4 rounded-xl">
            <BrainCircuit size={32} />
          </div>

          <div>

            <h2 className="text-xl font-semibold">
              AI Prediction Engine
            </h2>

            <p className="text-blue-200 text-sm mt-1">
              Logistic Regression • 19 input features
            </p>

          </div>

        </div>

        <div className="flex gap-8">

          <div>
            <p className="text-blue-200 text-xs">
              Total Predictions
            </p>

            <h3 className="text-2xl font-bold mt-1">
              {summary.total_predictions}
            </h3>
          </div>

          <div>
            <p className="text-blue-200 text-xs">
              Evaluated Customers
            </p>

            <h3 className="text-2xl font-bold mt-1">
              {summary.predicted_customers}
            </h3>
          </div>

        </div>

      </div>

      {/* Charts */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        <div className="bg-white border border-slate-200
          rounded-xl p-5 shadow-sm">

          <h2 className="font-bold text-lg">
            Customer Risk Distribution
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Based on each customer's latest prediction
          </p>

          {summary.predicted_customers === 0 ? (

            <div className="h-[300px] flex items-center
              justify-center text-slate-400">

              No predictions available

            </div>

          ) : (

            <ResponsiveContainer width="100%" height={300}>

              <PieChart>

                <Pie
                  data={riskData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={3}
                >

                  {riskData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.color}
                    />
                  ))}

                </Pie>

                <Tooltip />
                <Legend />

              </PieChart>

            </ResponsiveContainer>

          )}

        </div>

        <div className="bg-white border border-slate-200
          rounded-xl p-5 shadow-sm">

          <h2 className="font-bold text-lg">
            Prediction Overview
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Customer churn classification
          </p>

          <ResponsiveContainer width="100%" height={300}>

            <BarChart data={predictionData}>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis dataKey="name" fontSize={12} />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="count"
                name="Customers"
                radius={[6, 6, 0, 0]}
                maxBarSize={65}
              >

                {predictionData.map((item) => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}

              </Bar>

            </BarChart>

          </ResponsiveContainer>

        </div>

      </div>

      {/* High Risk Customers */}

      <div className="bg-white rounded-xl border
        border-slate-200 shadow-sm overflow-hidden">

        <div className="p-5 flex items-center
          justify-between border-b border-slate-100">

          <div>

            <h2 className="font-bold text-lg
              flex items-center gap-2">

              <AlertTriangle
                size={21}
                className="text-red-500"
              />

              High Risk Customers

            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Customers requiring priority attention
            </p>

          </div>

          <Link
            to="/customers"
            className="text-blue-600 text-sm font-medium
              flex items-center gap-2"
          >

            View Customers
            <ArrowRight size={16} />

          </Link>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-slate-50 text-slate-500">

              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Contract</th>
                <th className="p-4">Monthly Charges</th>
                <th className="p-4">Risk Score</th>
                <th className="p-4">Risk Level</th>
              </tr>

            </thead>

            <tbody>

              {highRisk.slice(0, 5).map((customer) => (

                <tr
                  key={customer.customer_id}
                  className="border-t border-slate-100
                    hover:bg-slate-50"
                >

                  <td className="p-4">

                    <p className="font-semibold">
                      {customer.name}
                    </p>

                    <p className="text-xs text-slate-500">
                      {customer.email}
                    </p>

                  </td>

                  <td className="p-4">
                    {customer.contract}
                  </td>

                  <td className="p-4">
                    {Number(customer.monthly_charges).toFixed(2)}
                  </td>

                  <td className="p-4 text-red-600 font-bold">
                    {Number(customer.churn_risk_score).toFixed(2)}%
                  </td>

                  <td className="p-4">
                    <RiskBadge risk={customer.risk_level} />
                  </td>

                </tr>

              ))}

              {highRisk.length === 0 && (

                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center text-slate-400"
                  >
                    No high-risk customers found
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* Recent Predictions */}

      <div className="bg-white rounded-xl border
        border-slate-200 shadow-sm overflow-hidden">

        <div className="p-5 border-b border-slate-100">

          <h2 className="font-bold text-lg
            flex items-center gap-2">

            <BarChart3
              size={21}
              className="text-blue-600"
            />

            Recent Predictions

          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Latest AI prediction activity
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-500">

              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Prediction</th>
                <th className="p-4">Risk Score</th>
                <th className="p-4">Risk Level</th>
                <th className="p-4">Date</th>
              </tr>

            </thead>

            <tbody>

              {recent.map((item) => (

                <tr
                  key={item.prediction_id}
                  className="border-t border-slate-100
                    hover:bg-slate-50"
                >

                  <td className="p-4 font-medium">
                    {item.customer_name}
                  </td>

                  <td className={`p-4 font-semibold
                    ${item.prediction === "Churn"
                      ? "text-red-600"
                      : "text-green-600"}`}>

                    {item.prediction}

                  </td>

                  <td className="p-4 font-medium">
                    {Number(item.churn_risk_score).toFixed(2)}%
                  </td>

                  <td className="p-4">
                    <RiskBadge risk={item.risk_level} />
                  </td>

                  <td className="p-4 text-slate-500">
                    {new Date(item.created_at).toLocaleString()}
                  </td>

                </tr>

              ))}

              {recent.length === 0 && (

                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center text-slate-400"
                  >
                    No prediction history available
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>

  );
}