import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductIqLayout from "../components/ProductIqLayout";
import { downloadReportFile, listReports } from "../services/productIqApi";
import { formatDateTime } from "../utils/productIqHelpers";

export default function ResearchReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listReports()
      .then((res) => setReports(res || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ProductIqLayout
      title="Research Reports"
      subtitle="Download generated PDF, Excel (.xlsx), and CSV reports for individual products and comparisons."
    >
      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
          Loading reports…
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center text-sm text-slate-500">
          No reports generated yet. Open any product in{" "}
          <Link to="/productiq/products" className="text-orange-600 font-semibold underline">
            Product Database
          </Link>{" "}
          and export from the Reports tab, or export from{" "}
          <Link to="/productiq/compare" className="text-orange-600 font-semibold underline">
            Product Comparison
          </Link>.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-orange-200/80 bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-orange-50/70 text-slate-600">
              <tr>
                <th className="px-4 py-3">Report Title</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Format</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map((rep) => (
                <tr key={rep.id} className="hover:bg-orange-50/30">
                  <td className="px-4 py-3 font-semibold text-slate-900">{rep.title}</td>
                  <td className="px-4 py-3 text-slate-600">{rep.reportType}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                      {rep.format}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDateTime(rep.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => downloadReportFile(rep.id, rep.format)}
                      className="rounded-lg bg-gradient-to-r from-orange-600 to-amber-500 px-3 py-1.5 font-semibold text-white"
                    >
                      Download {rep.format}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ProductIqLayout>
  );
}
