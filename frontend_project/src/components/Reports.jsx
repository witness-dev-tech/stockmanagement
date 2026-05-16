import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  ClipboardList, 
  Search, 
  Download, 
  Calendar,
  PackageCheck,
  ShoppingCart
} from 'lucide-react';
import api from "../api";

function Reports() {
  const [activeTab, setActiveTab] = useState('status'); // 'status' or 'stockout'
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchReportData();
  }, [activeTab]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const endpoint = activeTab === 'status' 
        ? '/api/reports/status-daily' 
        : '/api/reports/stockout-full';
      
      const response = await api.get(endpoint);
      
      // If it's the full stockout report, the array is inside response.data.data
      const result = activeTab === 'status' ? response.data : response.data.data;
      setData(result);
    } catch (err) {
      console.error("Report fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = data.filter(item =>
    item.Sparepart_Name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        
        {/* Header & Toggle Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
              Daily <span className="text-green-700">Inventory Reporting</span>
            </h1>
            <div className="flex items-center gap-2 text-slate-500 text-sm mt-1 font-medium">
              <Calendar size={14} /> {new Date().toLocaleDateString('en-GB')}
            </div>
          </div>

          <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
            <button 
              onClick={() => setActiveTab('status')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'status' ? 'bg-green-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <PackageCheck size={18} /> Daily Status
            </button>
            <button 
              onClick={() => setActiveTab('stockout')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'stockout' ? 'bg-green-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <ShoppingCart size={18} /> StockOut Log
            </button>
          </div>
        </div>

        {/* Search & Actions */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Filter by sparepart name..." 
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-600/20 outline-none transition-all"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-all">
            <Download size={18} /> Export CSV
          </button>
        </div>

        {/* Data Display */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          {loading ? (
            <div className="p-20 text-center text-slate-400 font-bold uppercase animate-pulse">Gathering Data...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                    {activeTab === 'status' ? (
                      <>
                        <th className="px-8 py-5">Sparepart Name</th>
                        <th className="px-8 py-5">Stored Quantity</th>
                        <th className="px-8 py-5">StockOut (Today)</th>
                        <th className="px-8 py-5 text-right">Remaining Quantity</th>
                      </>
                    ) : (
                      <>
                        <th className="px-8 py-5">Transaction ID</th>
                        <th className="px-8 py-5">Sparepart Name</th>
                        <th className="px-8 py-5">Qty</th>
                        <th className="px-8 py-5">Customer</th>
                        <th className="px-8 py-5 text-right">Total (FRW)</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredData.map((item, idx) => (
                    <tr key={idx} className="hover:bg-green-50/30 transition-colors">
                      {activeTab === 'status' ? (
                        <>
                          <td className="px-8 py-5 font-bold text-slate-800">{item.Sparepart_Name}</td>
                          <td className="px-8 py-5 text-slate-600">{item.Stored_Quantity}</td>
                          <td className="px-8 py-5 text-red-500 font-medium italic">-{item.StockOut}</td>
                          <td className="px-8 py-5 text-right">
                            <span className={`px-4 py-1 rounded-lg font-black ${item.Remaining_Quantity < 10 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-900'}`}>
                              {item.Remaining_Quantity}
                            </span>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-8 py-5 text-slate-400 font-mono text-xs">#SO-{item.StockOutID}</td>
                          <td className="px-8 py-5 font-bold text-slate-800">{item.Sparepart_Name}</td>
                          <td className="px-8 py-5 text-slate-600">{item.Quantity}</td>
                          <td className="px-8 py-5 font-medium text-slate-500">{item.CustomerName || 'Walk-in'}</td>
                          <td className="px-8 py-5 text-right font-black text-slate-900">
                            {Number(item.TotalPrice_FRW).toLocaleString()} FRW
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {filteredData.length === 0 && !loading && (
            <div className="p-20 text-center flex flex-col items-center">
              <ClipboardList className="text-slate-200 mb-4" size={48} />
              <p className="text-slate-500 font-bold tracking-tight">No records found for today.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reports;