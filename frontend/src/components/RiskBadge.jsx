export default function RiskBadge({ risk }) {

  const styles = {
    High: "bg-red-100 text-red-700",
    Medium: "bg-amber-100 text-amber-700",
    Low: "bg-green-100 text-green-700"
  };

  return (
    <span
      className={`inline-flex px-3 py-1 rounded-full
        text-xs font-semibold
        ${styles[risk] || "bg-slate-100 text-slate-600"}`}
    >
      {risk ? `${risk} Risk` : "Not Evaluated"}
    </span>
  );
}