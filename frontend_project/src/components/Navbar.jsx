import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  BarChart3, 
  LogOut, 
  UserCircle,
  LayoutGrid,
  Menu,
  X
} from 'lucide-react';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Get user from storage safely
  const username = localStorage.getItem('user') || 'Admin';

  // Handle scroll effect for a more premium feel
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    // Navigate first, then reload to clear memory/state
    navigate('/');
    window.location.reload(); 
  };

  /**
   * Enhanced Active State Logic:
   * Uses .startsWith() so that if you are on /sparepart/edit/1, 
   * the "Parts" link remains highlighted.
   */
  const getLinkStyle = (path) => {
    const isActive = location.pathname.startsWith(path);
    
    return isActive 
      ? 'text-green-500 bg-slate-800 lg:bg-transparent lg:text-green-400 border-l-4 border-green-500 lg:border-l-0 lg:border-b-2 lg:border-green-500' 
      : 'text-slate-400 hover:text-white hover:bg-slate-800 lg:hover:bg-transparent';
  };

  const navLinks = [
    { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: "Dashboard" },
    { to: '/sparepart', icon: <Package size={18} />, label: "Parts" },
    { to: '/stockin', icon: <ArrowDownCircle size={18} />, label: "Stock In" },
    { to: '/stockout', icon: <ArrowUpCircle size={18} />, label: "Stock Out" },
    { to: '/reports', icon: <BarChart3 size={18} />, label: "Reports" },
  ];

  return (
    <nav className={`sticky top-0 w-full transition-all duration-300 z-50 ${
      scrolled ? 'bg-slate-900/95 backdrop-blur-md shadow-2xl' : 'bg-slate-900 border-b border-slate-800'
    }`}>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex items-center justify-between h-20'>
          
          {/* Logo Section */}
          <Link to="/dashboard" className='flex items-center gap-3 flex-shrink-0 group'>
            <div className='bg-green-500/20 p-2 rounded-xl border border-green-500/30 group-hover:border-green-500/60 transition-colors'>
              <LayoutGrid className='text-green-500' size={24} />
            </div>
            <div className='flex flex-col'>
              <h1 className='text-white font-black text-lg leading-none tracking-tighter uppercase'>
                Stock <span className='text-green-500'>Inventory</span>
              </h1>
              <span className='text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1'>
                Management System
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className='hidden lg:flex items-center gap-2'>
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-widest transition-all duration-200 rounded-lg ${getLinkStyle(link.to)}`}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
          </div>

          {/* User Profile & Logout */}
          <div className='flex items-center gap-4'>
            <div className='hidden md:flex items-center gap-3 pr-4 border-r border-slate-800'>
              <div className='text-right'>
                <p className='text-[10px] text-slate-500 font-bold uppercase tracking-tighter'>Authorized User</p>
                <p className='text-sm font-bold text-white'>{username}</p>
              </div>
              <div className='bg-slate-800 p-1.5 rounded-full border border-slate-700'>
                <UserCircle size={24} className='text-slate-400' />
              </div>
            </div>
            
            <button 
              onClick={handleLogout} 
              className='hidden sm:flex items-center gap-2 bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all border border-red-500/20 active:scale-95'
            >
              <LogOut size={16} />
              Logout
            </button>

            {/* Mobile Toggle */}
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className='lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all'
              aria-label="Toggle Menu"
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div className={`lg:hidden overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className='px-4 pt-2 pb-8 space-y-2 bg-slate-900 border-t border-slate-800'>
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-4 px-5 py-4 rounded-xl text-sm font-black uppercase tracking-widest transition-colors ${getLinkStyle(link.to)}`}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
          
          <div className='pt-6 mt-6 border-t border-slate-800 space-y-4'>
            <div className='flex items-center gap-4 px-5'>
              <div className='bg-slate-800 p-2 rounded-full'>
                <UserCircle size={32} className='text-slate-400' />
              </div>
              <div>
                <p className='text-white font-bold'>{username}</p>
                <p className='text-slate-500 text-xs uppercase font-bold tracking-widest'>Access Level: Admin</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className='w-full flex items-center justify-center gap-3 py-4 text-white font-black uppercase tracking-widest bg-red-600 hover:bg-red-700 rounded-2xl shadow-lg shadow-red-900/20 transition-all active:scale-[0.98]'
            >
              <LogOut size={20} />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;