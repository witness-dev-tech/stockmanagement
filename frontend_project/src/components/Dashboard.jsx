import { Package, ArrowRight, Activity, ShieldCheck } from 'lucide-react';

function Dashboard() {
  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 bg-white">
      <div className="mb-6 p-4 bg-green-50 rounded-full text-green-700">
        <Package size={48} strokeWidth={1.5} />
      </div>

      <div className="text-center space-y-3">
        <p className="text-green-700 font-semibold tracking-[0.2em] uppercase text-sm">
          Precision Control
        </p>
        <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight">
          Stock Inventory <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-700 to-green-900 text-green-900">System</span>
        </h1>
        <p className="max-w-md mx-auto text-slate-500 text-lg">
          Manage spare parts, track stock-outs, and monitor your warehouse health in one place.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full px-6">
        {[
          { icon: <Activity className="text-blue-500" />, label: "Live Tracking", desc: "Real-time updates" },
          { icon: <ShieldCheck className="text-green-600" />, label: "Secure Audit", desc: "Transaction logs" },
          { icon: <Package className="text-orange-500" />, label: "Stock Control", desc: "Min/Max alerts" },
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/50">
            <div className="p-2 bg-white rounded-lg shadow-sm">{item.icon}</div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">{item.label}</h3>
              <p className="text-xs text-slate-500">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
export default Dashboard;