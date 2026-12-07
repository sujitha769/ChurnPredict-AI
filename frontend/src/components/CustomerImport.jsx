import { useRef, useState } from "react";

import {
  X,
  Upload,
  CloudUpload,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertCircle,
  RefreshCw
} from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


const CSV_HEADERS = [
  "name",
  "email",
  "phone",
  "gender",
  "senior_citizen",
  "partner",
  "dependents",
  "tenure",
  "phone_service",
  "multiple_lines",
  "internet_service",
  "online_security",
  "online_backup",
  "device_protection",
  "tech_support",
  "streaming_tv",
  "streaming_movies",
  "contract",
  "paperless_billing",
  "payment_method",
  "monthly_charges",
  "total_charges"
];


const SAMPLE_ROW = [
  "Sample Customer",
  "sample@example.com",
  "9876543210",
  "Male",
  0,
  "Yes",
  "No",
  12,
  "Yes",
  "No",
  "Fiber optic",
  "No",
  "Yes",
  "No",
  "No",
  "Yes",
  "Yes",
  "Month-to-month",
  "Yes",
  "Electronic check",
  85.50,
  1026.00
];


export default function CustomerImport({
  onClose,
  onSuccess
}) {

  const { logout } = useAuth();

  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);

  const [uploading, setUploading] = useState(false);

  const [dragging, setDragging] = useState(false);

  const [error, setError] = useState("");

  const [result, setResult] = useState(null);


  // Validate selected file

  const selectFile = (selectedFile) => {

    if (!selectedFile || uploading) return;

    setError("");
    setResult(null);
    setFile(null);

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {

      setError("Please select a valid CSV file.");

      return;

    }

    if (selectedFile.size > 10 * 1024 * 1024) {

      setError("File size must not exceed 10 MB.");

      return;

    }

    if (selectedFile.size === 0) {

      setError("The selected file is empty.");

      return;

    }

    setFile(selectedFile);

  };


  // File input handler

  const handleFileChange = (e) => {

    selectFile(e.target.files[0]);

    e.target.value = "";

  };


  // Drag and drop handler

  const handleDrop = (e) => {

    e.preventDefault();

    setDragging(false);

    selectFile(e.dataTransfer.files[0]);

  };


  // Download CSV template

  const downloadTemplate = () => {

    const csvContent = [
      CSV_HEADERS.join(","),
      SAMPLE_ROW.join(",")
    ].join("\r\n");

    const blob = new Blob(
      [csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "customer_import_template.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

  };


  // Upload CSV to FastAPI

  const handleImport = async () => {

    if (!file || uploading) return;

    setUploading(true);

    setError("");

    setResult(null);

    try {

      const formData = new FormData();

      formData.append("file", file);

      const response = await api.post(
        "/customer-import/csv",
        formData,
        {
          headers: {
            "Content-Type": undefined
          }
        }
      );

      setResult(response.data);

      if (response.data.imported > 0) {

        onSuccess?.();

      }

    } catch (err) {

      if (err.response?.status === 401) {

        logout();

        return;

      }

      const detail = err.response?.data?.detail;

      if (typeof detail === "string") {

        setError(detail);

      } else if (detail?.columns) {

        setError(
          `Missing columns: ${detail.columns.join(", ")}`
        );

      } else if (Array.isArray(detail)) {

        setError(
          detail.map((item) => item.msg).join(" | ")
        );

      } else {

        setError(
          "Unable to import customers. Please check your CSV file."
        );

      }

    } finally {

      setUploading(false);

    }

  };


  return (

    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-title"
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6"
      >


        {/* Modal Header */}

        <div className="flex items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="bg-green-100 text-green-600 rounded-xl p-3">

              <FileSpreadsheet size={28} />

            </div>

            <div>

              <h2
                id="import-title"
                className="text-xl font-bold text-slate-900"
              >

                Import Customers

              </h2>

              <p className="text-sm text-slate-500 mt-1">

                Upload multiple customer records using CSV.

              </p>

            </div>

          </div>

          <button
            onClick={onClose}
            disabled={uploading}
            aria-label="Close import dialog"
            className="text-slate-500 hover:text-slate-800 disabled:opacity-40"
          >

            <X size={24} />

          </button>

        </div>


        {/* Upload Area */}

        <div
          onDragOver={(e) => {

            e.preventDefault();

            if (!uploading) setDragging(true);

          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`mt-6 border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
            dragging
              ? "border-blue-500 bg-blue-50"
              : "border-slate-300 bg-slate-50"
          }`}
        >

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading}
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="w-full disabled:opacity-50"
          >

            <CloudUpload
              size={48}
              className="mx-auto text-blue-600 mb-4"
            />

            <p className="font-semibold text-slate-800">

              Click to upload or drag and drop

            </p>

            <p className="text-sm text-slate-500 mt-2">

              CSV files only — Maximum 10 MB

            </p>

            <p className="text-xs text-slate-400 mt-1">

              Up to 10,000 customer records per upload

            </p>

          </button>

        </div>


        {/* Selected File */}

        {file && (

          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-between gap-3">

            <div className="flex items-center gap-3 min-w-0">

              <FileSpreadsheet
                size={26}
                className="text-green-600 shrink-0"
              />

              <div className="min-w-0">

                <p className="font-medium text-slate-800 break-all">

                  {file.name}

                </p>

                <p className="text-xs text-slate-500">

                  {(file.size / 1024).toFixed(2)} KB

                </p>

              </div>

            </div>

            <button
              disabled={uploading}
              onClick={() => {

                setFile(null);

                setResult(null);

                setError("");

              }}
              aria-label="Remove selected file"
              className="text-red-500 disabled:opacity-40"
            >

              <X size={19} />

            </button>

          </div>

        )}


        {/* Download Template */}

        <button
          onClick={downloadTemplate}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-sm mt-5"
        >

          <Download size={18} />

          Download Sample CSV Template

        </button>


        {/* Instructions */}

        <div className="mt-5 bg-blue-50 border border-blue-100 rounded-lg p-4">

          <h3 className="font-semibold text-blue-800 text-sm">

            Import Guidelines

          </h3>

          <ul className="list-disc pl-5 text-sm text-blue-700 space-y-1 mt-2">

            <li>Use the provided CSV template.</li>

            <li>Include all required customer columns.</li>

            <li>Existing customer emails will be skipped.</li>

            <li>Invalid records will be reported separately.</li>

          </ul>

        </div>


        {/* Error Message */}

        {error && (

          <div className="mt-5 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3 text-red-700">

            <AlertCircle size={21} className="shrink-0" />

            <p className="text-sm break-words">

              {error}

            </p>

          </div>

        )}


        {/* Import Result */}

        {result && (

          <div className="mt-6 space-y-4">

            <div className="flex items-center gap-2 text-slate-800">

              <CheckCircle2
                size={22}
                className="text-green-600"
              />

              <h3 className="font-bold text-lg">

                Import Completed

              </h3>

            </div>

            <p className="text-sm text-slate-500">

              Total records processed: {result.total_records}

            </p>


            {/* Summary Cards */}

            <div className="grid grid-cols-3 gap-3">

              <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">

                <h2 className="text-3xl font-bold text-green-600">

                  {result.imported}

                </h2>

                <p className="text-sm text-green-700 mt-1">

                  Imported

                </p>

              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">

                <h2 className="text-3xl font-bold text-amber-600">

                  {result.duplicates}

                </h2>

                <p className="text-sm text-amber-700 mt-1">

                  Duplicates

                </p>

              </div>

              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">

                <h2 className="text-3xl font-bold text-red-600">

                  {result.failed}

                </h2>

                <p className="text-sm text-red-700 mt-1">

                  Failed

                </p>

              </div>

            </div>


            {/* Invalid Record Details */}

            {result.errors?.length > 0 && (

              <div className="border border-red-200 rounded-lg overflow-hidden">

                <div className="bg-red-50 p-3">

                  <h3 className="font-semibold text-red-700">

                    Invalid Records

                  </h3>

                </div>

                <div className="max-h-48 overflow-y-auto p-3 space-y-3">

                  {result.errors.map((item, index) => (

                    <div
                      key={index}
                      className="border-b border-slate-100 pb-2"
                    >

                      <p className="text-sm font-semibold text-red-600">

                        Row {item.row}

                      </p>

                      <p className="text-xs text-slate-600 mt-1 whitespace-pre-wrap break-words">

                        {item.error}

                      </p>

                    </div>

                  ))}

                </div>

                {result.failed > result.errors.length && (

                  <p className="p-3 text-xs text-slate-500">

                    Only the first {result.errors.length} errors
                    are displayed.

                  </p>

                )}

              </div>

            )}

          </div>

        )}


        {/* Footer Buttons */}

        <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-slate-100">

          <button
            disabled={uploading}
            onClick={onClose}
            className="border border-slate-300 px-5 py-3 rounded-lg font-medium hover:bg-slate-50 disabled:opacity-40"
          >

            {result ? "Close" : "Cancel"}

          </button>

          {!result && (

            <button
              onClick={handleImport}
              disabled={!file || uploading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-medium flex items-center gap-2 disabled:opacity-50"
            >

              {uploading ? (

                <RefreshCw
                  size={19}
                  className="animate-spin"
                />

              ) : (

                <Upload size={19} />

              )}

              {uploading
                ? "Importing..."
                : "Import Customers"}

            </button>

          )}

        </div>

      </div>

    </div>

  );

}