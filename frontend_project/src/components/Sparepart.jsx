import React, { useState, useEffect } from 'react';
import { PackagePlus, Tag, Hash, DollarSign, Calculator, ChevronLeft, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import API from "../api"; // Corrected to match the exact capitalized export default from api.js

function Sparepart() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        quantity: '',
        price: ''
    });
    const [totalValue, setTotalValue] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false); // State tracker to disable buttons on flight

    // Auto-calculate total value whenever quantity or unit price values shift
    useEffect(() => {
        const total = (Number(formData.quantity) || 0) * (Number(formData.price) || 0);
        setTotalValue(total);
    }, [formData.quantity, formData.price]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Maps state parameters directly to backend database column layout properties
            const payload = {
                Name: formData.name,
                Category: formData.category,
                Quantity: formData.quantity,
                UnitPrice: formData.price
            };

            // Corrected endpoint target prefix path matching backend mounting configuration mapping
            await API.post('/parts/parts', payload);
            
            alert("Spare part registered successfully!");
            navigate('/dashboard');
        } catch (err) {
            console.error("Registration failed:", err);
            
            // Check if server validation responded with a custom error message detail block
            const errorMessage = err.response?.data?.message || "Failed to register spare part.";
            alert(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4">
            {/* Navigation Header bar block */}
            <div className="max-w-2xl mx-auto mb-6">
                <Link to="/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-green-800 transition-colors font-semibold text-sm group">
                    <ChevronLeft size={16} className="transform group-hover:-translate-x-1 transition-transform" />
                    Back to Inventory
                </Link>
            </div>

            {/* Central Form Registration Widget Context Area Card Container */}
            <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl shadow-slate-200/60 overflow-hidden border border-slate-100">
                <div className="flex flex-col md:flex-row">
                    
                    {/* Visual left accent summary card sidebar element decoration anchor banner block */}
                    <div className="bg-green-900 md:w-1/3 p-8 text-white flex flex-col justify-center items-center text-center">
                        <div className="bg-green-800/50 p-4 rounded-full mb-4 animate-pulse">
                            <PackagePlus size={40} />
                        </div>
                        <h2 className="text-xl font-bold leading-tight">Add New Spare Part</h2>
                        <p className="text-green-200 text-xs mt-2 opacity-80">
                            Register new items into the central repository
                        </p>
                    </div>

                    {/* Functional Interactive Dynamic Content Input Entry Interface Field Set Block */}
                    <div className="md:w-2/3 p-8">
                        <form onSubmit={handleSubmit} className="space-y-5">
                            
                            {/* Input Field: Spare Part Designation Label Block */}
                            <div className="space-y-1">
                                <label htmlFor="name" className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                                    <PackagePlus size={14} /> Item Name
                                </label>
                                <input 
                                    type="text" id="name" name="name" 
                                    value={formData.name} onChange={handleChange}
                                    placeholder="e.g. Alternator Belt" 
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:bg-white outline-none transition-all" 
                                    disabled={isSubmitting}
                                    required 
                                />
                            </div>

                            {/* Input Field: Organizational Category Assignment Descriptor Wrapper Block */}
                            <div className="space-y-1">
                                <label htmlFor="category" className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                    <Tag size={14} /> Category
                                </label>
                                <input 
                                    type="text" id="category" name="category" 
                                    value={formData.category} onChange={handleChange}
                                    placeholder="Engine, Electrical, Body..." 
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:bg-white outline-none transition-all" 
                                    disabled={isSubmitting}
                                    required 
                                />
                            </div>

                            {/* Dual Layout Composite Numeric Data Matrix Parameters Sub Grid Segment Box Container */}
                            <div className="grid grid-cols-2 gap-4">
                                {/* Parameter Block: Inventory Batch Quantity Count */}
                                <div className="space-y-1">
                                    <label htmlFor="quantity" className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                        <Hash size={14} /> Quantity
                                    </label>
                                    <input 
                                        type="number" id="quantity" name="quantity" min="0"
                                        value={formData.quantity} onChange={handleChange}
                                        placeholder="0" 
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:bg-white outline-none transition-all shadow-inner" 
                                        disabled={isSubmitting}
                                        required 
                                    />
                                </div>
                                
                                {/* Parameter Block: Base Marketplace Cost Valuation Coefficient Ratio Unit Matrix Metric */}
                                <div className="space-y-1">
                                    <label htmlFor="price" className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                        <DollarSign size={14} /> Unit Price (FRW)
                                    </label>
                                    <input 
                                        type="number" id="price" name="price" min="0" step="0.01"
                                        value={formData.price} onChange={handleChange}
                                        placeholder="0" 
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:bg-white outline-none transition-all shadow-inner" 
                                        disabled={isSubmitting}
                                        required 
                                    />
                                </div>
                            </div>

                            {/* Auto Calculation Feedback Monitor Panel Interface Component Section View Wrapper */}
                            <div className="space-y-1">
                                <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                    <Calculator size={14} /> Total Inventory Value
                                </label>
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        readOnly
                                        value={`${totalValue.toLocaleString()} FRW`} 
                                        className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none cursor-not-allowed" 
                                    />
                                </div>
                            </div>

                            {/* Event Submission Trigger Action Control Interface Button Module Component Element */}
                            <button 
                                type="submit" 
                                disabled={isSubmitting}
                                className="w-full bg-green-800 hover:bg-green-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-green-900/20 transform active:scale-95 transition-all mt-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="animate-spin" size={18} />
                                        Processing Registration...
                                    </>
                                ) : (
                                    "Register Spare Part"
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Sparepart;