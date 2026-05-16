import React, { useState, useEffect } from 'react';
import { ArrowDownLeft, Package, Calendar, Hash, CheckCircle2, Search } from 'lucide-react';
import api from "../api"; 

function Stockin() {
    const [parts, setParts] = useState([]); // To store parts from DB
    const [formData, setFormData] = useState({
        partId: '',
        quantity: '',
        date: new Date().toISOString().split('T')[0] // Default to today
    });
    const [loading, setLoading] = useState(false);

    // Fetch existing parts to populate the dropdown
    useEffect(() => {
        const fetchParts = async () => {
            try {
                const response = await api.get('/parts/parts');
                setParts(response.data);
            } catch (err) {
                console.error("Failed to load parts", err);
            }
        };
        fetchParts();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Send payload fields perfectly aligned with your backend parameters
            await api.post('/stock/in', {
                PartID: formData.partId,
                Quantity: formData.quantity, // 🌟 FIXED: Changed from StockInQuantity to match backend parameters
                Date: formData.date          // 🌟 FIXED: Changed from StockInDate to match backend parameters
            });
            
            alert("Stock updated successfully!");
            // Reset quantity but keep date and part for potential bulk entry
            setFormData({ ...formData, quantity: '' });
        } catch (err) {
            console.error("Stock In Submission Error:", err);
            alert("Error updating stock: " + (err.response?.data?.error || err.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
                
                {/* Header Section */}
                <div className="bg-green-900 p-8 text-center relative">
                    <div className="absolute top-4 right-4 text-green-700/40">
                        <ArrowDownLeft size={80} strokeWidth={1} />
                    </div>
                    
                    <div className="relative z-10">
                        <div className="inline-flex p-3 bg-green-800 rounded-2xl mb-4 text-white shadow-inner">
                            <Package size={32} />
                        </div>
                        <h1 className="text-2xl font-bold text-white uppercase tracking-wider">Stock In</h1>
                        <p className="text-green-200/80 text-sm font-medium">Record new inventory arrival</p>
                    </div>
                </div>

                {/* Form Section */}
                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    
                    {/* Part Selection */}
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                            <Search size={14} className="text-green-700" /> 
                            Select Spare Part
                        </label>
                        <select 
                            value={formData.partId}
                            onChange={(e) => setFormData({...formData, partId: e.target.value})}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:bg-white outline-none transition-all shadow-sm"
                            required
                        >
                            <option value="">Choose an item...</option>
                            {parts.map(part => (
                                <option key={part.PartID} value={part.PartID}>
                                    {part.Name} (Current: {part.Quantity})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Quantity */}
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                            <Hash size={14} className="text-green-700" /> 
                            New Arrival Quantity
                        </label>
                        <input 
                            type="number" 
                            min="1"
                            placeholder="0" 
                            value={formData.quantity}
                            onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:bg-white outline-none transition-all shadow-sm" 
                            required 
                        />
                    </div>

                    {/* Date */}
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                            <Calendar size={14} className="text-green-700" /> 
                            Stock in Date
                        </label>
                        <input 
                            type="date" 
                            value={formData.date}
                            onChange={(e) => setFormData({...formData, date: e.target.value})}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:bg-white outline-none transition-all shadow-sm text-slate-600" 
                            required 
                        />
                    </div>

                    {/* Submit Button */}
                    <button 
                        type="submit" 
                        disabled={loading}
                        className="group w-full bg-green-900 hover:bg-green-800 disabled:bg-slate-400 text-white font-bold py-4 rounded-2xl shadow-lg shadow-green-900/20 transition-all transform active:scale-95 flex items-center justify-center gap-3"
                    >
                        <span>{loading ? "Recording..." : "Record Stock In"}</span>
                        {!loading && <CheckCircle2 size={20} className="group-hover:scale-110 transition-transform" />}
                    </button>
                    
                    <p className="text-center text-[10px] text-slate-400 uppercase font-semibold">
                        Confirm details before submission
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Stockin;