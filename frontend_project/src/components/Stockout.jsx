import React, { useState, useEffect } from 'react';
import { 
  Package, 
  MinusCircle, 
  Trash2, 
  Calendar, 
  Hash, 
  Search,
  ArrowUpRight,
  User,
  Loader2,
  Edit 
} from 'lucide-react';
import api from "../api"; // Custom axios instance with baseURL and Auth headers

function Stockout() {
  const [parts, setParts] = useState([]);
  const [history, setHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState(''); 
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [editingId, setEditingId] = useState(null); 

  const [formData, setFormData] = useState({
    partId: '',
    quantity: '',
    unitPrice: '',
    customerName: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Load parts and transaction history on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setFetching(true);
      const [partsRes, historyRes] = await Promise.all([
        api.get('parts/parts'),
        api.get('/stock/out') 
      ]);
      setParts(partsRes.data);
      setHistory(historyRes.data);
    } catch (err) {
      console.error("Error loading system data:", err);
    } finally {
      setFetching(false);
    }
  };

  // Auto-calculate total price
  const totalValue = (Number(formData.quantity) || 0) * (Number(formData.unitPrice) || 0);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Populate form with existing data when user clicks the Edit button
  const handleEditClick = (row) => {
    setEditingId(row.StockOutID);
    setFormData({
      partId: row.PartID.toString(),
      quantity: row.StockOutQuantity.toString(),
      unitPrice: row.StockOutUnitPrice.toString(),
      customerName: row.CustomerName || '',
      date: row.StockOutDate ? row.StockOutDate.split('T')[0] : new Date().toISOString().split('T')[0]
    });
  };

  // Cancel Edit mode tracking
  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({
      partId: '',
      quantity: '',
      unitPrice: '',
      customerName: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const requestedQty = Number(formData.quantity); 
    const selectedPart = parts.find(p => p.PartID === parseInt(formData.partId));
    
    // Validations
    if (requestedQty <= 0) {
      alert("Please enter a valid quantity greater than 0.");
      return;
    }

    // Adjusting stock validation logic for editing scenarios
    let availableStock = selectedPart ? selectedPart.Quantity : 0;
    if (editingId) {
      const originalRecord = history.find(h => h.StockOutID === editingId);
      if (originalRecord && originalRecord.PartID === parseInt(formData.partId)) {
        availableStock += originalRecord.StockOutQuantity; 
      }
    }

    if (requestedQty > availableStock) {
      alert(`Insufficient stock! Total max capacity limit: ${availableStock} units.`);
      return;
    }

    setLoading(true);
    try {
      // 🌟 FIXED: Unified payloads to pass uppercase property structures matching backend keys safely
      const payload = {
        PartID: formData.partId,
        Qty: formData.quantity,
        Price: formData.unitPrice, 
        Date: formData.date,
        CustomerName: formData.customerName
      };

      if (editingId) {
        await api.put(`/stock/out/${editingId}`, payload);
        alert("Transaction log updated and master stock re-synced.");
      } else {
        await api.post('/stock/out', payload);
        alert("Stock deduction recorded and inventory synced.");
      }

      // Reset form variables and switch out of edit mode
      setEditingId(null);
      setFormData({
        partId: '',
        quantity: '',
        unitPrice: '',
        customerName: '',
        date: new Date().toISOString().split('T')[0]
      });
      await loadData();
    } catch (err) {
      console.error("Submission operational failure:", err);
      alert("Failed to commit operation. Check log data configurations.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure? This will remove the record and re-sync master stock.")) return;
    try {
      await api.delete(`/stock/out/${id}`);
      if (editingId === id) handleCancelEdit();
      loadData();
    } catch (err) {
      alert("Delete failed.");
    }
  };

  // Dynamic Filter Computation for Live Searching
  const filteredHistory = history.filter(row => {
    const term = searchTerm.toLowerCase();
    const partName = (row.Sparepart_Name || '').toLowerCase();
    const clientName = (row.CustomerName || '').toLowerCase();
    return partName.includes(term) || clientName.includes(term);
  });

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
      {/* Header Section */}
      <header className="mb-10 text-center">
        <div className="inline-flex items-center justify-center p-3 bg-green-100 rounded-2xl mb-4">
          <Package className="text-green-700" size={32} />
        </div>
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-800 uppercase">
          Stock Out <span className="text-green-700">Management</span>
        </h1>
        <p className="text-slate-500 font-medium mt-1">Record outbound items and customer sales</p>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Form Card */}
        <section className="lg:col-span-4 bg-white rounded-2xl shadow-xl border border-slate-100 flex flex-col">
          <div className="p-6 border-b border-slate-50 bg-slate-50/30 rounded-t-2xl flex items-center gap-3">
            <div className={`p-2 rounded-lg ${editingId ? 'bg-amber-100 text-amber-600' : 'bg-red-100 text-red-600'}`}>
              <MinusCircle size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">{editingId ? 'Modify Ledger' : 'New Deduction'}</h2>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                {editingId ? 'Updating transaction log' : 'Deduct from inventory'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="space-y-1">
              <label className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                <Package size={14} /> Select Spare Part
              </label>
              <select 
                name="partId"
                value={formData.partId}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                required
              >
                <option value="">Choose item...</option>
                {parts.map(part => (
                  <option key={part.PartID} value={part.PartID}>
                    {part.Name} (Stock: {part.Quantity})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                <User size={14} /> Customer Name
              </label>
              <input 
                type="text" 
                name="customerName"
                placeholder="e.g. Kigali Logistics"
                value={formData.customerName}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                required 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                  <Hash size={14} /> Qty
                </label>
                <input 
                  type="number" 
                  name="quantity"
                  min="1"
                  placeholder="0"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none" 
                  required 
                />
              </div>
              <div className="space-y-1">
                <label className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                  Unit Price
                </label>
                <input 
                  type="number" 
                  name="unitPrice"
                  min="0"
                  placeholder="FRW"
                  value={formData.unitPrice}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none" 
                  required 
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                <ArrowUpRight size={14} /> Total Value (Auto)
              </label>
              <div className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl font-bold text-slate-700">
                {totalValue.toLocaleString()} FRW
              </div>
            </div>

            <div className="space-y-1">
              <label className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                <Calendar size={14} /> Date
              </label>
              <input 
                type="date" 
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none" 
                required 
              />
            </div>

            <div className="flex flex-col gap-2">
              <button 
                type="submit" 
                disabled={loading}
                className={`w-full mt-2 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
                  editingId ? 'bg-amber-600 hover:bg-amber-700' : 'bg-slate-900 hover:bg-green-800'
                }`}
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : (editingId ? <Edit size={18} /> : <MinusCircle size={18} />)}
                {editingId ? "Update Stock Out" : "Commit Stock Out"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-2 px-4 rounded-xl transition-all text-sm"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        {/* List Card */}
        <section className="lg:col-span-8 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/30">
            <h2 className="text-xl font-bold text-slate-800">Recent Transactions</h2>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search history..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)} 
                className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-full focus:ring-2 focus:ring-green-500 outline-none w-full md:w-64"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-black tracking-widest border-b">
                  <th className="px-6 py-4">Item & Client</th>
                  <th className="px-6 py-4 text-center">Qty</th>
                  <th className="px-6 py-4">Total Value</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {fetching ? (
                  <tr><td colSpan="4" className="text-center py-10 text-slate-400">Loading history...</td></tr>
                ) : filteredHistory.map((row) => ( 
                  <tr key={row.StockOutID} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{row.Sparepart_Name || 'Unknown Item'}</div>
                      <div className="text-[10px] text-slate-400 font-medium uppercase">
                        {row.CustomerName} • {new Date(row.StockOutDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center font-semibold text-slate-600">{row.StockOutQuantity}</td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-red-600">{Number(row.StockOutTotalPrice).toLocaleString()} FRW</div>
                      <div className="text-[10px] text-slate-400">{Number(row.StockOutUnitPrice).toLocaleString()} / unit</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button 
                          onClick={() => handleEditClick(row)}
                          className="p-2 text-slate-400 hover:text-amber-600 transition-colors"
                          title="Edit Transaction"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(row.StockOutID)}
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                          title="Delete Transaction"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!fetching && filteredHistory.length === 0 && (
                  <tr><td colSpan="4" className="text-center py-10 text-slate-400">No matching transactions found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Stockout;