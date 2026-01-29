import React, { useState, useEffect } from 'react';
import { 
  BedDouble, 
  Users, 
  CalendarCheck, 
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Brush,
  RefreshCw
} from '../components/Icons';
import API from '../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState({
    rooms: 0,
    guests: 0,
    bookings: 0,
    revenue: 0,
    occupiedRooms: 0,
    dirtyRooms: 0
  });
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [roomsRes, guestsRes, bookingsRes] = await Promise.all([
        API.get('/rooms'),
        API.get('/guests'),
        API.get('/bookings')
      ]);

      const rooms = roomsRes.data.data;
      setStats({
        rooms: rooms.length,
        guests: guestsRes.data.count,
        bookings: bookingsRes.data.count,
        revenue: bookingsRes.data.data.reduce((acc, curr) => acc + curr.totalAmount, 0),
        occupiedRooms: rooms.filter(r => r.status === 'Occupied').length,
        dirtyRooms: rooms.filter(r => r.cleaningStatus === 'Dirty').length
      });
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch stats', error);
      toast.error('Failed to refresh stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const cards = [
    { title: 'Total Rooms', value: stats.rooms, icon: <BedDouble className="text-blue-600" />, bg: 'bg-blue-50' },
    { title: 'Total Guests', value: stats.guests, icon: <Users className="text-purple-600" />, bg: 'bg-purple-50' },
    { title: 'New Bookings', value: stats.bookings, icon: <CalendarCheck className="text-emerald-600" />, bg: 'bg-emerald-50' },
    { title: 'Total Revenue', value: `$${stats.revenue}`, icon: <TrendingUp className="text-amber-600" />, bg: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Hospitality Overview</h1>
          <p className="text-slate-500">Welcome to your daily dashboard. <span className="text-xs font-normal">Last updated: {lastUpdated.toLocaleTimeString()}</span></p>
        </div>
        <button 
          onClick={fetchStats}
          className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-primary-600 hover:border-primary-100 transition-all shadow-sm flex items-center gap-2 text-sm font-semibold"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${card.bg}`}>
                {card.icon}
              </div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Live</span>
            </div>
            <h3 className="text-slate-500 text-sm font-medium">{card.title}</h3>
            <p className="text-2xl font-bold text-slate-800 mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Clock size={20} className="text-primary-500" />
            Room Status Real-time
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-500" size={18} />
                <span className="text-slate-700 font-medium">Available Rooms</span>
              </div>
              <span className="font-bold text-slate-800">{stats.rooms - stats.occupiedRooms}</span>
            </div>
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
              <div className="flex items-center gap-3">
                <Users className="text-blue-500" size={18} />
                <span className="text-slate-700 font-medium">Occupied Rooms</span>
              </div>
              <span className="font-bold text-slate-800">{stats.occupiedRooms}</span>
            </div>
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
              <div className="flex items-center gap-3">
                <AlertCircle className="text-amber-500" size={18} />
                <span className="text-slate-700 font-medium">Under Maintenance</span>
              </div>
              <span className="font-bold text-slate-800">0</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Brush size={20} className="text-accent-500" />
            Housekeeping Summary
          </h2>
          <div className="flex flex-col items-center justify-center h-48">
            <div className="mb-4 text-center">
              <p className="text-4xl font-bold text-slate-800">{stats.dirtyRooms}</p>
              <p className="text-slate-500 text-sm uppercase tracking-widest mt-1">Pending Cleanups</p>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-accent-500 h-full transition-all duration-1000" 
                style={{ width: `${(stats.dirtyRooms / stats.rooms) * 100 || 0}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
