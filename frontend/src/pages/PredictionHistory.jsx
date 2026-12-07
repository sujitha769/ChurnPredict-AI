import { useEffect, useState } from "react";

import {
  History,
  Search,
  Download,
  RefreshCw,
  BrainCircuit,
  TrendingUp,
  ShieldCheck,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import api from "../api/axios";
import RiskBadge from "../components/RiskBadge";
import { useAuth } from "../context/AuthContext";

const PAGE_SIZE = 10;

export default function PredictionHistory() {

  const { logout } = useAuth();

  const [predictions, setPredictions] = useState([]);
  const [search, setSearch] = useState("");
  const [risk, setRisk] = useState("");
  const [result, setResult] = useState("");

  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // Fetch prediction history

  const fetchPredictions = async () => {

    setLoading(true);
    setError("");

    try {

      const response = await api.get("/predictions");

      setPredictions(response.data);
      setPage(0);

    } catch (err) {

      if (err.response?.status === 401) {
        logout();
        return;
      }

      setError("Unable to load prediction history.");

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {
    fetchPredictions();
  }, []);


  // Statistics

  const totalPredictions = predictions.length;

  const churnCount = predictions.filter(
    (item) => item.prediction === "Churn"
  ).length;

  const noChurnCount = predictions.filter(
    (item) => item.prediction === "No Churn"
  ).length;

  const highRiskCount = predictions.filter(
    (item) => item.risk_level === "High"
  ).length;


  // Search and filters

  const filteredPredictions = predictions.filter((item) => {

    const matchesSearch = String(item.customer_name || "")
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesRisk =
      !risk || item.risk_level === risk;

    const matchesResult =
      !result || item.prediction === result;

    return matchesSearch && matchesRisk && matchesResult;

  });


  // Pagination

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPredictions.length / PAGE_SIZE)
  );

  const visiblePredictions = filteredPredictions.slice(
    page * PAGE_SIZE,
    (page + 1) * PAGE_SIZE
  );


  // Export CSV

  const exportCSV = () => {

    const headers = [
      "Prediction ID",
      "Customer ID",
      "Customer Name",
      "Prediction",
      "Risk Score",
      "Risk Level",
      "Created At"
    ];

    const rows = filteredPredictions.map((item) => [
      item.prediction_id ?? item.id,
      item.customer_id,
      item.customer_name,
      item.prediction,
      item.churn_risk_score,
      item.risk_level,
      item.created_at
    ]);

    const escapeCSV = (value) => {

      let text = String(value ?? "");

      // Prevent spreadsheet formula injection
      if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replaceAll('"', '""')}"`;
    };

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "churn_prediction_history.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

  };


  const resetFilters = () => {

    setSearch("");
    setRisk("");
    setResult("");
    setPage(0);

  };


  const stats = [
    {
      title: "Total Predictions",
      value: totalPredictions,
      icon: BrainCircuit,
      color: "bg-blue-100 text-blue-600"
    },
    {
      title: "Churn Predictions",
      value: churnCount,
      icon: TrendingUp,
      color: "bg-red-100 text-red-600"
    },
    {
      title: "No Churn Predictions",
      value: noChurnCount,
      icon: ShieldCheck,
      color: "bg-green-100 text-green-600"
    },
    {
      title: "High Risk Predictions",
      value: highRiskCount,
      icon: History,
      color: "bg-amber-100 text-amber-600"
    }
  ];


  const inputClass =
    "border border-slate-200 rounded-lg px-4 py-3 bg-white text-sm outline-none focus:ring-2 focus:ring-blue-500";


  return (

    <div className="space-y-6">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            Prediction History
          </h1>

          <p className="text-slate-500 mt-2">
            Track and analyze previous AI churn predictions.
          </p>

        </div>

        <div className="flex gap-3">

          <button
            onClick={fetchPredictions}
            disabled={loading}
            className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-3 rounded-lg hover:bg-slate-50 disabled:opacity-50"
          >

            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />

            Refresh

          </button>

          <button
            onClick={exportCSV}
            disabled={loading || filteredPredictions.length === 0}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg disabled:opacity-50"
          >

            <Download size={18} />

            Export CSV

          </button>

        </div>

      </div>


      {/* Statistics Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {stats.map((stat) => (

          <div
            key={stat.title}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
          >

            <div className="flex items-center justify-between">

              <p className="text-sm text-slate-500 font-medium">
                {stat.title}
              </p>

              <div className={`p-3 rounded-xl ${stat.color}`}>

                <stat.icon size={23} />

              </div>

            </div>

            <h2 className="text-3xl font-bold mt-4">

              {loading ? "—" : stat.value}

            </h2>

          </div>

        ))}

      </div>


      {/* Error Message */}

      {error && (

        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">

          {error}

        </div>

      )}


      {/* Search and Filters */}

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

        <div className="flex flex-wrap items-center gap-3">

          <div className="relative flex-1 min-w-[220px]">

            <Search
              size={19}
              className="absolute left-3 top-3.5 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search customer name..."
              value={search}
              onChange={(e) => {

                setSearch(e.target.value);
                setPage(0);

              }}
              className={`${inputClass} w-full pl-10`}
            />

          </div>


          <select
            value={risk}
            onChange={(e) => {

              setRisk(e.target.value);
              setPage(0);

            }}
            className={inputClass}
          >

            <option value="">All Risk Levels</option>
            <option value="High">High Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="Low">Low Risk</option>

          </select>


          <select
            value={result}
            onChange={(e) => {

              setResult(e.target.value);
              setPage(0);

            }}
            className={inputClass}
          >

            <option value="">All Predictions</option>
            <option value="Churn">Churn</option>
            <option value="No Churn">No Churn</option>

          </select>


          <button
            onClick={resetFilters}
            className="text-blue-600 font-medium text-sm px-3"
          >

            Reset Filters

          </button>

        </div>

      </div>


      {/* Prediction History Table */}

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

        <div className="p-5 border-b border-slate-100 flex items-center gap-3">

          <History
            size={23}
            className="text-blue-600"
          />

          <div>

            <h2 className="text-lg font-bold">
              Prediction Records
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Historical customer churn evaluations
            </p>

          </div>

        </div>


        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-500">

              <tr>

                <th className="p-4">ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Prediction</th>
                <th className="p-4">Risk Score</th>
                <th className="p-4">Risk Level</th>
                <th className="p-4">Predicted At</th>

              </tr>

            </thead>

            <tbody>

              {loading ? (

                <tr>

                  <td colSpan={6} className="p-12 text-center">

                    <RefreshCw className="animate-spin mx-auto text-blue-600 mb-3" />

                    <p className="text-slate-500">
                      Loading prediction history...
                    </p>

                  </td>

                </tr>

              ) : visiblePredictions.length === 0 ? (

                <tr>

                  <td colSpan={6} className="p-12 text-center text-slate-400">

                    <History size={42} className="mx-auto mb-3" />

                    No prediction records found.

                  </td>

                </tr>

              ) : (

                visiblePredictions.map((item) => (

                  <tr
                    key={item.prediction_id ?? item.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >

                    <td className="p-4 text-slate-500">

                      #{item.prediction_id ?? item.id}

                    </td>


                    <td className="p-4">

                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold">

                          {item.customer_name?.charAt(0).toUpperCase() || "C"}

                        </div>

                        <div>

                          <p className="font-semibold">

                            {item.customer_name}

                          </p>

                          <p className="text-xs text-slate-500">

                            Customer #{item.customer_id}

                          </p>

                        </div>

                      </div>

                    </td>


                    <td className="p-4">

                      <span className={`font-semibold ${
                        item.prediction === "Churn"
                          ? "text-red-600"
                          : "text-green-600"
                      }`}>

                        {item.prediction}

                      </span>

                    </td>


                    <td className="p-4 min-w-[140px]">

                      <p className="font-bold mb-2">

                        {Number(item.churn_risk_score).toFixed(2)}%

                      </p>

                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">

                        <div
                          className={`h-full rounded-full ${
                            item.risk_level === "High"
                              ? "bg-red-500"
                              : item.risk_level === "Medium"
                              ? "bg-amber-500"
                              : "bg-green-500"
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, Number(item.churn_risk_score))
                            )}%`
                          }}
                        />

                      </div>

                    </td>


                    <td className="p-4">

                      <RiskBadge risk={item.risk_level} />

                    </td>


                    <td className="p-4 text-slate-500 whitespace-nowrap">

                      {item.created_at
                        ? new Date(item.created_at).toLocaleString()
                        : "—"}

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>


        {/* Pagination */}

        <div className="p-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">

          <p className="text-sm text-slate-500">

            Showing {visiblePredictions.length} of{" "}
            {filteredPredictions.length} predictions

          </p>

          <div className="flex items-center gap-3">

            <button
              disabled={page === 0 || loading}
              onClick={() => setPage((previous) => previous - 1)}
              className="border border-slate-200 rounded-lg p-2 disabled:opacity-40"
              aria-label="Previous page"
            >

              <ChevronLeft size={20} />

            </button>

            <span className="text-sm font-medium">

              Page {page + 1} of {totalPages}

            </span>

            <button
              disabled={page + 1 >= totalPages || loading}
              onClick={() => setPage((previous) => previous + 1)}
              className="border border-slate-200 rounded-lg p-2 disabled:opacity-40"
              aria-label="Next page"
            >

              <ChevronRight size={20} />

            </button>

          </div>

        </div>

      </div>


      {/* Information */}

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">

        <div className="flex items-center gap-2 text-blue-800 font-semibold">

          <BrainCircuit size={21} />

          About AI Predictions

        </div>

        <p className="text-sm text-blue-700 mt-2">

          Predictions are generated using our trained Logistic
          Regression model based on 19 customer features.
          Risk scores support customer retention decisions
          but do not guarantee future customer behavior.

        </p>

      </div>

    </div>

  );
}