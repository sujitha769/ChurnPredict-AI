import { useEffect, useState } from "react";

import {
  useNavigate,
  useParams,
  Link
} from "react-router-dom";

import {
  User,
  Wifi,
  CreditCard,
  Save,
  ArrowLeft,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


const initialForm = {
  name: "",
  email: "",
  phone: "",
  gender: "Male",
  senior_citizen: 0,
  partner: "No",
  dependents: "No",
  tenure: 0,
  phone_service: "Yes",
  multiple_lines: "No",
  internet_service: "DSL",
  online_security: "No",
  online_backup: "No",
  device_protection: "No",
  tech_support: "No",
  streaming_tv: "No",
  streaming_movies: "No",
  contract: "Month-to-month",
  paperless_billing: "Yes",
  payment_method: "Electronic check",
  monthly_charges: "",
  total_charges: ""
};


const internetFields = [
  "online_security",
  "online_backup",
  "device_protection",
  "tech_support",
  "streaming_tv",
  "streaming_movies"
];


const yesNo = [
  { label: "Yes", value: "Yes" },
  { label: "No", value: "No" }
];


const inputClass =
  "w-full border border-slate-300 rounded-lg px-4 py-3 text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-500";


function InputField({
  label,
  name,
  value,
  onChange,
  type = "text",
  ...props
}) {

  return (

    <div>

      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-700 mb-2"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required
        className={inputClass}
        {...props}
      />

    </div>

  );
}


function SelectField({
  label,
  name,
  value,
  options,
  onChange,
  disabled = false
}) {

  return (

    <div>

      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-700 mb-2"
      >
        {label}
      </label>

      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={inputClass}
      >

        {options.map((option) => (

          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>

        ))}

      </select>

    </div>

  );
}


function FormSection({
  title,
  description,
  icon: Icon,
  children
}) {

  return (

    <div className="bg-white rounded-xl border border-slate-200 shadow-sm">

      <div className="p-5 border-b border-slate-100 flex items-center gap-3">

        <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">

          <Icon size={23} />

        </div>

        <div>

          <h2 className="text-lg font-bold">
            {title}
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            {description}
          </p>

        </div>

      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

        {children}

      </div>

    </div>

  );
}


export default function CustomerForm() {

  const { id } = useParams();

  const navigate = useNavigate();

  const { logout } = useAuth();

  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    ...initialForm
  });

  const [loading, setLoading] = useState(isEdit);

  const [loadFailed, setLoadFailed] = useState(false);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");


  // Load existing customer for editing

  useEffect(() => {

    if (!isEdit) {

      setForm({ ...initialForm });
      setLoading(false);
      setLoadFailed(false);
      setError("");

      return;
    }

    const controller = new AbortController();

    const fetchCustomer = async () => {

      setLoading(true);
      setLoadFailed(false);
      setError("");

      try {

        const response = await api.get(
          `/customers/${id}`,
          { signal: controller.signal }
        );

        const customer = response.data;

        const customerForm = {};

        Object.keys(initialForm).forEach((key) => {

          customerForm[key] =
            customer[key] ?? initialForm[key];

        });

        setForm(customerForm);

      } catch (err) {

        if (controller.signal.aborted) return;

        if (err.response?.status === 401) {

          logout();
          return;
        }

        setLoadFailed(true);

        setError("Unable to load customer details.");

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    };

    fetchCustomer();

    return () => controller.abort();

  }, [id, isEdit, logout]);


  // Handle input changes

  const handleChange = (e) => {

    const { name, value } = e.target;

    setForm((previous) => {

      const updated = {
        ...previous,
        [name]: value
      };


      // Phone service dependency

      if (name === "phone_service") {

        updated.multiple_lines =
          value === "No"
            ? "No phone service"
            : "No";

      }


      // Internet service dependency

      if (name === "internet_service") {

        internetFields.forEach((field) => {

          if (value === "No") {

            updated[field] = "No internet service";

          } else if (
            previous[field] === "No internet service"
          ) {

            updated[field] = "No";

          }

        });

      }

      return updated;

    });

  };


  // Save or update customer

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");


    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim()
    ) {

      setError("Please enter all personal details.");
      return;
    }


    const payload = {

      ...form,

      name: form.name.trim(),

      email: form.email.trim().toLowerCase(),

      phone: form.phone.trim(),

      senior_citizen: Number(form.senior_citizen),

      tenure: Number(form.tenure),

      monthly_charges: Number(form.monthly_charges),

      total_charges: Number(form.total_charges)

    };


    if (
      payload.tenure < 0 ||
      payload.monthly_charges < 0 ||
      payload.total_charges < 0
    ) {

      setError("Charges and tenure cannot be negative.");

      return;
    }


    setSaving(true);

    try {

      if (isEdit) {

        await api.put(
          `/customers/${id}`,
          payload
        );

      } else {

        await api.post(
          "/customers",
          payload
        );

      }

      navigate("/customers", { replace: true });

    } catch (err) {

      if (err.response?.status === 401) {

        logout();
        return;
      }

      const detail = err.response?.data?.detail;

      if (typeof detail === "string") {

        setError(detail);

      } else if (Array.isArray(detail)) {

        setError(

          detail.map((item) => {

            const field = item.loc?.slice(-1)[0];

            return `${field}: ${item.msg}`;

          }).join(" | ")

        );

      } else {

        setError("Unable to save customer details.");

      }

    } finally {

      setSaving(false);

    }

  };


  const serviceOptions =
    form.internet_service === "No"

      ? [
          {
            label: "No internet service",
            value: "No internet service"
          }
        ]

      : yesNo;


  const multipleLineOptions =
    form.phone_service === "No"

      ? [
          {
            label: "No phone service",
            value: "No phone service"
          }
        ]

      : yesNo;


  if (loading) {

    return (

      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">

        <RefreshCw
          size={35}
          className="animate-spin text-blue-600"
        />

        <p className="text-slate-500">
          Loading customer details...
        </p>

      </div>

    );
  }


  if (loadFailed) {

    return (

      <div className="bg-red-50 border border-red-200 rounded-xl p-6">

        <p className="text-red-700">
          {error}
        </p>

        <Link
          to="/customers"
          className="inline-block mt-4 text-blue-600 font-medium"
        >
          Back to Customers
        </Link>

      </div>

    );
  }


  return (

    <div className="space-y-6">


      {/* Page Heading */}

      <div>

        <Link
          to="/customers"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 text-sm mb-4"
        >

          <ArrowLeft size={18} />

          Back to Customers

        </Link>

        <h1 className="text-3xl font-bold text-slate-900">

          {isEdit
            ? "Edit Customer"
            : "Add New Customer"}

        </h1>

        <p className="text-slate-500 mt-2">

          {isEdit

            ? "Update customer details and telecom service information."

            : "Enter customer details for management and AI churn prediction."}

        </p>

      </div>


      {/* Error Message */}

      {error && (

        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-3">

          <AlertCircle size={21} />

          {error}

        </div>

      )}


      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >


        {/* Personal Information */}

        <FormSection
          title="Personal Information"
          description="Basic customer profile and demographic details"
          icon={User}
        >

          <InputField
            label="Full Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter customer name"
            minLength={2}
            maxLength={100}
          />

          <InputField
            label="Email Address"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="customer@example.com"
            maxLength={150}
          />

          <InputField
            label="Phone Number"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="Enter phone number"
            maxLength={20}
          />

          <SelectField
            label="Gender"
            name="gender"
            value={form.gender}
            onChange={handleChange}
            options={[
              { label: "Male", value: "Male" },
              { label: "Female", value: "Female" }
            ]}
          />

          <SelectField
            label="Senior Citizen"
            name="senior_citizen"
            value={form.senior_citizen}
            onChange={handleChange}
            options={[
              { label: "No", value: 0 },
              { label: "Yes", value: 1 }
            ]}
          />

          <SelectField
            label="Partner"
            name="partner"
            value={form.partner}
            onChange={handleChange}
            options={yesNo}
          />

          <SelectField
            label="Dependents"
            name="dependents"
            value={form.dependents}
            onChange={handleChange}
            options={yesNo}
          />

        </FormSection>


        {/* Telecom Services */}

        <FormSection
          title="Telecom Services"
          description="Phone, internet and additional subscribed services"
          icon={Wifi}
        >

          <SelectField
            label="Phone Service"
            name="phone_service"
            value={form.phone_service}
            onChange={handleChange}
            options={yesNo}
          />

          <SelectField
            label="Multiple Lines"
            name="multiple_lines"
            value={form.multiple_lines}
            onChange={handleChange}
            options={multipleLineOptions}
            disabled={form.phone_service === "No"}
          />

          <SelectField
            label="Internet Service"
            name="internet_service"
            value={form.internet_service}
            onChange={handleChange}
            options={[
              { label: "DSL", value: "DSL" },
              {
                label: "Fiber optic",
                value: "Fiber optic"
              },
              {
                label: "No Internet",
                value: "No"
              }
            ]}
          />

          <SelectField
            label="Online Security"
            name="online_security"
            value={form.online_security}
            onChange={handleChange}
            options={serviceOptions}
            disabled={form.internet_service === "No"}
          />

          <SelectField
            label="Online Backup"
            name="online_backup"
            value={form.online_backup}
            onChange={handleChange}
            options={serviceOptions}
            disabled={form.internet_service === "No"}
          />

          <SelectField
            label="Device Protection"
            name="device_protection"
            value={form.device_protection}
            onChange={handleChange}
            options={serviceOptions}
            disabled={form.internet_service === "No"}
          />

          <SelectField
            label="Tech Support"
            name="tech_support"
            value={form.tech_support}
            onChange={handleChange}
            options={serviceOptions}
            disabled={form.internet_service === "No"}
          />

          <SelectField
            label="Streaming TV"
            name="streaming_tv"
            value={form.streaming_tv}
            onChange={handleChange}
            options={serviceOptions}
            disabled={form.internet_service === "No"}
          />

          <SelectField
            label="Streaming Movies"
            name="streaming_movies"
            value={form.streaming_movies}
            onChange={handleChange}
            options={serviceOptions}
            disabled={form.internet_service === "No"}
          />

        </FormSection>


        {/* Contract and Billing */}

        <FormSection
          title="Contract & Billing Information"
          description="Customer subscription, payment and billing details"
          icon={CreditCard}
        >

          <InputField
            label="Tenure (Months)"
            name="tenure"
            type="number"
            value={form.tenure}
            onChange={handleChange}
            min={0}
            step={1}
          />

          <SelectField
            label="Contract Type"
            name="contract"
            value={form.contract}
            onChange={handleChange}
            options={[
              {
                label: "Month-to-month",
                value: "Month-to-month"
              },
              {
                label: "One year",
                value: "One year"
              },
              {
                label: "Two year",
                value: "Two year"
              }
            ]}
          />

          <SelectField
            label="Paperless Billing"
            name="paperless_billing"
            value={form.paperless_billing}
            onChange={handleChange}
            options={yesNo}
          />

          <SelectField
            label="Payment Method"
            name="payment_method"
            value={form.payment_method}
            onChange={handleChange}
            options={[
              {
                label: "Electronic check",
                value: "Electronic check"
              },
              {
                label: "Mailed check",
                value: "Mailed check"
              },
              {
                label: "Bank transfer (automatic)",
                value: "Bank transfer (automatic)"
              },
              {
                label: "Credit card (automatic)",
                value: "Credit card (automatic)"
              }
            ]}
          />

          <InputField
            label="Monthly Charges"
            name="monthly_charges"
            type="number"
            value={form.monthly_charges}
            onChange={handleChange}
            placeholder="0.00"
            min={0}
            step="0.01"
          />

          <InputField
            label="Total Charges"
            name="total_charges"
            type="number"
            value={form.total_charges}
            onChange={handleChange}
            placeholder="0.00"
            min={0}
            step="0.01"
          />

        </FormSection>


        {/* Form Actions */}

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">

          <p className="text-sm text-slate-500">

            All customer details are securely submitted
            to the backend using authenticated API requests.

          </p>

          <div className="flex items-center gap-3">

            <Link
              to="/customers"
              className="border border-slate-300 px-5 py-3 rounded-lg font-medium hover:bg-slate-50"
            >

              Cancel

            </Link>

            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2 disabled:opacity-50"
            >

              {saving ? (

                <RefreshCw
                  size={19}
                  className="animate-spin"
                />

              ) : (

                <Save size={19} />

              )}

              {saving

                ? "Saving..."

                : isEdit

                  ? "Update Customer"

                  : "Save Customer"}

            </button>

          </div>

        </div>

      </form>

    </div>

  );
}