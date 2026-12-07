import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Upload,
  Users,
  Search,
  Plus,
  Pencil,
  Trash2,
  BrainCircuit,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
  AlertTriangle,
  CheckCircle2
} from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import RiskBadge from "../components/RiskBadge";
import CustomerImport from "../components/CustomerImport";

const PAGE_SIZE = 10;

export default function Customers() {

  const { logout } = useAuth();

  const [customers, setCustomers] = useState([]);
  const [showImport, setShowImport] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkResult, setBulkResult] = useState(null);

  const [search, setSearch] = useState("");
  const [contract, setContract] = useState("");
  const [internetService, setInternetService] = useState("");

  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [predictingId, setPredictingId] = useState(null);
  const [prediction, setPrediction] = useState(null);

  const [selectedCustomer, setSelectedCustomer] =
    useState(null);

  const [deleteCustomer, setDeleteCustomer] =
    useState(null);

  const [deleting, setDeleting] = useState(false);


  // Fetch Customers

  useEffect(() => {

    const controller = new AbortController();

    const fetchCustomers = async () => {

      setLoading(true);
      setError("");

      try {

        const response = await api.get("/customers", {

          params: {
            search: search || undefined,
            contract: contract || undefined,
            internet_service: internetService || undefined,
            skip: page * PAGE_SIZE,
            limit: PAGE_SIZE + 1
          },

          signal: controller.signal

        });

        setHasNext(response.data.length > PAGE_SIZE);

        setCustomers(
          response.data.slice(0, PAGE_SIZE)
        );

      } catch (err) {

        if (controller.signal.aborted) return;

        if (err.response?.status === 401) {
          logout();
          return;
        }

        setError("Unable to load customers.");

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    };

    const timer = setTimeout(fetchCustomers, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [
    search,
    contract,
    internetService,
    page,
    refreshKey,
    logout
  ]);


  // Generate Churn Prediction

  const handlePredict = async (customerId) => {

    setPredictingId(customerId);
    setError("");
    setSuccess("");

    try {

      const response = await api.post(
        `/predictions/${customerId}`
      );

      setPrediction(response.data);

    } catch (err) {

      if (err.response?.status === 401) {
        logout();
        return;
      }

      setError("Unable to generate churn prediction.");

    } finally {

      setPredictingId(null);

    }
  };


  // Generate predictions for all unpredicted customers
  const handleBulkPredict = async () => {
    if (bulkLoading || predictingId !== null) return;
    setBulkLoading(true);
    setError("");
    setSuccess("");
    setBulkResult(null);
    try {
      const response = await api.post("/bulk-predictions/generate");
      setBulkResult(response.data);
      setRefreshKey(previous => previous + 1);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }
      setError("Unable to generate bulk predictions.");
    } finally {
      setBulkLoading(false);
    }
  };

  // Delete Customer

  const handleDelete = async () => {

    if (!deleteCustomer) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {

      await api.delete(
        `/customers/${deleteCustomer.id}`
      );

      setDeleteCustomer(null);

      setSuccess("Customer deleted successfully.");

      if (customers.length === 1 && page > 0) {
        setPage((previous) => previous - 1);
      }

      setRefreshKey((previous) => previous + 1);

    } catch (err) {

      if (err.response?.status === 401) {
        logout();
        return;
      }

      setError("Unable to delete customer.");

      setDeleteCustomer(null);

    } finally {

      setDeleting(false);

    }
  };


  const resetFilters = () => {

    setSearch("");
    setContract("");
    setInternetService("");
    setPage(0);

  };


  const inputClass =
    "border border-slate-200 rounded-lg px-4 py-2.5 bg-white outline-none focus:ring-2 focus:ring-blue-500 text-sm";


  return (

    <div className="space-y-6">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            Customer Management
          </h1>

          <p className="text-slate-500 mt-2">
            Manage customers and identify potential churn risks.
          </p>

        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleBulkPredict}
            disabled={bulkLoading || predictingId !== null}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-lg font-medium disabled:opacity-50"
          >
            {bulkLoading ? <RefreshCw size={20} className="animate-spin" /> : <BrainCircuit size={20} />}
            {bulkLoading ? "Generating Predictions..." : "Predict All Customers"}
          </button>
          <button
            type="button"
            onClick={() => setShowImport(true)}
            className="flex items-center gap-2 bg-white border border-green-300 text-green-700 hover:bg-green-50 px-5 py-3 rounded-lg font-medium"
          >
            <Upload size={20} />
            Import CSV
          </button>
          <Link
            to="/customers/add"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-medium"
          >
  
            <Plus size={20} />
            Add Customer
  
          </Link>
        </div>

      </div>


      {/* Messages */}

      {error && (

        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 flex justify-between">

          {error}

          <button onClick={() => setError("")}>
            <X size={18} />
          </button>

        </div>

      )}

      {success && (

        <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4 flex items-center gap-2">

          <CheckCircle2 size={20} />

          {success}

        </div>

      )}


      {/* Search and Filters */}

      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">

        <div className="flex flex-wrap items-center gap-3">

          <div className="relative flex-1 min-w-[220px]">

            <Search
              size={19}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="text"
              value={search}
              placeholder="Search name, email or phone..."
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              className={`${inputClass} w-full pl-10`}
            />

          </div>


          <select
            value={contract}
            onChange={(e) => {
              setContract(e.target.value);
              setPage(0);
            }}
            className={inputClass}
          >

            <option value="">All Contracts</option>

            <option value="Month-to-month">
              Month-to-month
            </option>

            <option value="One year">
              One year
            </option>

            <option value="Two year">
              Two year
            </option>

          </select>


          <select
            value={internetService}
            onChange={(e) => {
              setInternetService(e.target.value);
              setPage(0);
            }}
            className={inputClass}
          >

            <option value="">All Internet Services</option>

            <option value="DSL">DSL</option>

            <option value="Fiber optic">
              Fiber optic
            </option>

            <option value="No">
              No Internet
            </option>

          </select>


          <button
            onClick={resetFilters}
            className="text-blue-600 text-sm font-medium px-3"
          >
            Reset
          </button>

          <button
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
            className="border border-slate-200 rounded-lg p-2.5 hover:bg-slate-50"
            aria-label="Refresh customers"
          >

            <RefreshCw size={19} />

          </button>

        </div>

      </div>


      {/* Customer Table */}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

        <div className="p-5 border-b border-slate-100 flex items-center gap-3">

          <Users className="text-blue-600" />

          <h2 className="font-bold text-lg">
            Customer Directory
          </h2>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-500">

              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Contract</th>
                <th className="p-4">Internet</th>
                <th className="p-4">Tenure</th>
                <th className="p-4">Monthly Charges</th>
                <th className="p-4">Actions</th>
              </tr>

            </thead>

            <tbody>

              {loading ? (

                <tr>

                  <td
                    colSpan={6}
                    className="p-12 text-center text-slate-500"
                  >

                    <RefreshCw
                      className="animate-spin mx-auto mb-3 text-blue-600"
                    />

                    Loading customers...

                  </td>

                </tr>

              ) : customers.length === 0 ? (

                <tr>

                  <td
                    colSpan={6}
                    className="p-12 text-center text-slate-400"
                  >

                    <Users size={40} className="mx-auto mb-3" />

                    No customers found

                  </td>

                </tr>

              ) : (

                customers.map((customer) => (

                  <tr
                    key={customer.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >

                    <td className="p-4">

                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">

                          {customer.name.charAt(0).toUpperCase()}

                        </div>

                        <div>

                          <p className="font-semibold text-slate-800">
                            {customer.name}
                          </p>

                          <p className="text-xs text-slate-500">
                            {customer.email}
                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="p-4">
                      {customer.contract}
                    </td>

                    <td className="p-4">
                      {customer.internet_service}
                    </td>

                    <td className="p-4">
                      {customer.tenure} months
                    </td>

                    <td className="p-4 font-medium">
                      {Number(customer.monthly_charges).toFixed(2)}
                    </td>

                    <td className="p-4">

                      <div className="flex items-center gap-2">

                        <button
                          onClick={() =>
                            handlePredict(customer.id)
                          }
                          disabled={predictingId !== null || bulkLoading}
                          className="flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50"
                        >

                          {predictingId === customer.id ? (

                            <RefreshCw
                              size={15}
                              className="animate-spin"
                            />

                          ) : (

                            <BrainCircuit size={16} />

                          )}

                          {predictingId === customer.id
                            ? "Predicting..."
                            : "Predict"}

                        </button>


                        <button
                          title="View Customer"
                          onClick={() =>
                            setSelectedCustomer(customer)
                          }
                          className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
                        >

                          <Eye size={18} />

                        </button>


                        <Link
                          title="Edit Customer"
                          to={`/customers/edit/${customer.id}`}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        >

                          <Pencil size={17} />

                        </Link>


                        <button
                          title="Delete Customer"
                          onClick={() =>
                            setDeleteCustomer(customer)
                          }
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        >

                          <Trash2 size={17} />

                        </button>

                      </div>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>


        {/* Pagination */}

        <div className="p-4 border-t border-slate-100 flex items-center justify-between">

          <p className="text-sm text-slate-500">

            Page {page + 1} · Showing {customers.length} customers

          </p>

          <div className="flex items-center gap-2">

            <button
              disabled={page === 0 || loading}
              onClick={() =>
                setPage((previous) => previous - 1)
              }
              className="flex items-center gap-1 border border-slate-200 px-3 py-2 rounded-lg text-sm disabled:opacity-40"
            >

              <ChevronLeft size={17} />
              Previous

            </button>

            <button
              disabled={!hasNext || loading}
              onClick={() =>
                setPage((previous) => previous + 1)
              }
              className="flex items-center gap-1 border border-slate-200 px-3 py-2 rounded-lg text-sm disabled:opacity-40"
            >

              Next
              <ChevronRight size={17} />

            </button>

          </div>

        </div>

      </div>


      {/* AI Prediction Result Modal */}

      {prediction && (

        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl w-full max-w-lg p-7 shadow-2xl">

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">

                <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">

                  <BrainCircuit size={28} />

                </div>

                <div>

                  <h2 className="text-xl font-bold">
                    AI Prediction Result
                  </h2>

                  <p className="text-xs text-slate-500">
                    Logistic Regression Model
                  </p>

                </div>

              </div>

              <button onClick={() => setPrediction(null)}>
                <X className="text-slate-500" />
              </button>

            </div>


            <div className="mt-6 bg-slate-50 rounded-xl p-5">

              <p className="text-sm text-slate-500">
                Customer
              </p>

              <h3 className="text-xl font-bold mt-1">
                {prediction.customer_name}
              </h3>

              <div className="flex items-center justify-between mt-5">

                <p className="text-sm text-slate-500">
                  Churn Risk Score
                </p>

                <RiskBadge risk={prediction.risk_level} />

              </div>

              <h2 className={`text-5xl font-bold mt-3 ${
                prediction.risk_level === "High"
                  ? "text-red-600"
                  : prediction.risk_level === "Medium"
                  ? "text-amber-600"
                  : "text-green-600"
              }`}>

                {Number(prediction.churn_risk_score).toFixed(2)}%

              </h2>

              <div className="w-full h-3 bg-slate-200 rounded-full mt-4 overflow-hidden">

                <div
                  className={`h-full rounded-full ${
                    prediction.risk_level === "High"
                      ? "bg-red-500"
                      : prediction.risk_level === "Medium"
                      ? "bg-amber-500"
                      : "bg-green-500"
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, prediction.churn_risk_score)
                    )}%`
                  }}
                />

              </div>

              <div className="flex justify-between mt-5">

                <span className="text-slate-500">
                  Prediction
                </span>

                <span className="font-bold">
                  {prediction.prediction}
                </span>

              </div>

            </div>


            <div className="mt-5 p-4 bg-blue-50 rounded-lg">

              <h3 className="font-semibold text-blue-800">
                Recommended Action
              </h3>

              <p className="text-sm text-blue-700 mt-2">

                {prediction.risk_level === "High"
                  ? "Contact the customer and consider suitable retention offers."
                  : prediction.risk_level === "Medium"
                  ? "Monitor customer satisfaction and provide proactive support."
                  : "Maintain service quality and regular customer engagement."}

              </p>

            </div>

            <p className="text-xs text-slate-500 mt-3">
              This is a model-generated risk score, not a guaranteed churn probability.
            </p>

            <button
              onClick={() => setPrediction(null)}
              className="w-full mt-5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 font-medium"
            >

              Done

            </button>

          </div>

        </div>

      )}


      {/* Customer Details Modal */}

      {selectedCustomer && (

        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto p-7">

            <div className="flex justify-between items-center mb-6">

              <h2 className="text-xl font-bold">
                Customer Details
              </h2>

              <button onClick={() => setSelectedCustomer(null)}>
                <X />
              </button>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              {Object.entries(selectedCustomer).map(
                ([key, value]) => (

                  <div
                    key={key}
                    className="bg-slate-50 rounded-lg p-3"
                  >

                    <p className="text-xs text-slate-500 capitalize">
                      {key.replaceAll("_", " ")}
                    </p>

                    <p className="font-medium text-sm mt-1 break-all">

                      {key === "senior_citizen"
                        ? value === 1 ? "Yes" : "No"
                        : String(value ?? "-")}

                    </p>

                  </div>

                )
              )}

            </div>

          </div>

        </div>

      )}


      {/* Delete Confirmation Modal */}

      {deleteCustomer && (

        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl w-full max-w-md p-7">

            <div className="bg-red-100 text-red-600 w-14 h-14 rounded-full flex items-center justify-center mb-4">

              <AlertTriangle size={28} />

            </div>

            <h2 className="text-xl font-bold">
              Delete Customer?
            </h2>

            <p className="text-slate-500 mt-3">

              Are you sure you want to delete{" "}
              <strong>{deleteCustomer.name}</strong>?
              Their prediction history will also be deleted.
              This action cannot be undone.

            </p>

            <div className="flex gap-3 mt-6">

              <button
                disabled={deleting}
                onClick={() => setDeleteCustomer(null)}
                className="flex-1 border border-slate-200 rounded-lg py-3 disabled:opacity-50"
              >

                Cancel

              </button>

              <button
                disabled={deleting}
                onClick={handleDelete}
                className="flex-1 bg-red-600 text-white rounded-lg py-3 disabled:opacity-50"
              >

                {deleting ? "Deleting..." : "Delete"}

              </button>

            </div>

          </div>

        </div>

      )}

      {/* Bulk Prediction Result Modal */}
      {bulkResult && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="bulk-title" className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <h2 id="bulk-title" className="text-xl font-bold flex items-center gap-2">
                <BrainCircuit className="text-indigo-600" /> Bulk Prediction Results
              </h2>
              <button aria-label="Close results" onClick={() => setBulkResult(null)}><X /></button>
            </div>
            <p className="text-sm text-slate-500 mt-3">Previously predicted customers are skipped.</p>
            {bulkResult.total_customers === 0 && (
              <p className="mt-4 bg-blue-50 text-blue-800 rounded-lg p-4">No unpredicted customers found. All customers have already been evaluated, or the directory is empty.</p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
              {[
                ["Processed", bulkResult.total_customers, "bg-slate-50 text-slate-800"],
                ["Successful", bulkResult.successful, "bg-green-50 text-green-700"],
                ["Failed", bulkResult.failed, "bg-red-50 text-red-700"],
                ["High Risk", bulkResult.high_risk, "bg-red-50 text-red-700"],
                ["Medium Risk", bulkResult.medium_risk, "bg-amber-50 text-amber-700"],
                ["Low Risk", bulkResult.low_risk, "bg-green-50 text-green-700"],
                ["Predicted Churn", bulkResult.churn_customers, "bg-red-50 text-red-700"],
                ["Predicted No Churn", bulkResult.no_churn_customers, "bg-green-50 text-green-700"]
              ].map(([label, value, style]) => (
                <div key={label} className={`rounded-xl p-4 text-center ${style}`}>
                  <p className="text-2xl font-bold">{value}</p>
                  <p className="text-sm mt-1">{label}</p>
                </div>
              ))}
            </div>
            {bulkResult.errors?.length > 0 && (
              <div className="mt-4 max-h-40 overflow-y-auto bg-red-50 rounded-lg p-3 text-sm text-red-700">
                {bulkResult.errors.map((item, index) => (
                  <p key={index}>{item.customer_name} (ID {item.customer_id}): {item.error}</p>
                ))}
                {bulkResult.failed > bulkResult.errors.length && <p>Only the first {bulkResult.errors.length} errors are shown.</p>}
              </div>
            )}
            <p className="text-xs text-slate-500 mt-4">These are model predictions, not confirmed customer churn outcomes.</p>
            <button onClick={() => setBulkResult(null)} className="w-full mt-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-3 font-medium">Done</button>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {showImport && (
        <CustomerImport
          onClose={() => setShowImport(false)}
          onSuccess={() => {
            setSearch("");
            setContract("");
            setInternetService("");
            setPage(0);
            setRefreshKey((previous) => previous + 1);
          }}
        />
      )}

    </div>

  );
}