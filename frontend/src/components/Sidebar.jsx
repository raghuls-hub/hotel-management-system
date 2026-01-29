import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BedDouble, 
  Users, 
  CalendarCheck, 
  Brush, 
  CreditCard, 
  TrendingUp,
  LogOut,
  Hotel
} from './Icons';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/' },
    { name: 'Rooms', icon: <BedDouble size={20} />, path: '/rooms' },
    { name: 'Guests', icon: <Users size={20} />, path: '/guests' },
    { name: 'Bookings', icon: <CalendarCheck size={20} />, path: '/bookings' },
    { name: 'Housekeeping', icon: <Brush size={20} />, path: '/housekeeping' },
    { name: 'Billing', icon: <CreditCard size={20} />, path: '/billing' },
    { name: 'Reports', icon: <TrendingUp size={20} />, path: '/reports' },
    { name: 'Staff', icon: <Users size={20} />, path: '/staff' },
  ];

  return (
    <div className="h-screen w-64 bg-white border-r border-slate-200 flex flex-col shadow-sm fixed left-0 top-0">
      <div className="p-6 flex items-center gap-3 text-primary-600">
        <Hotel size={32} />
        <span className="text-xl font-bold tracking-tight text-slate-800">GrandStay</span>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-primary-50 text-primary-600 font-semibold' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-primary-600'
              }`
            }
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="flex items-center gap-3 px-4 py-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
            {user?.name?.charAt(0)}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-sm font-semibold text-slate-800 truncate">{user?.name}</span>
            <span className="text-xs text-slate-500 capitalize">{user?.role}</span>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
