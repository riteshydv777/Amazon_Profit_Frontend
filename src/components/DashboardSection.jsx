import DashboardNavbar from "./DashboardNavbar";

export default function DashboardSection({ title, description, action, children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardNavbar />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-orange-500">Ecom Analytics</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">{title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">{description}</p>
          </div>
          {action}
        </div>
        {children}
      </div>
    </div>
  );
}
