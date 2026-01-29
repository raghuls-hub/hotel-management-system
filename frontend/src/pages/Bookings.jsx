import { CalendarCheck, Plus, Search, Filter, ArrowRight, CheckCircle2, XCircle, LogOut, Loader2 } from '../components/Icons';
import API from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [newBooking, setNewBooking] = useState({
    guest: '',
    room: '',
    checkInDate: '',
    checkOutDate: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bookingsRes, roomsRes, guestsRes] = await Promise.all([
        API.get('/bookings'),
        API.get('/rooms'),
        API.get('/guests')
      ]);
      setBookings(bookingsRes.data.data);
      setRooms(roomsRes.data.data.filter(r => r.status === 'Vacant'));
      setGuests(guestsRes.data.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await API.post('/bookings', newBooking);
      toast.success('Booking created successfully');
      setShowModal(false);
      setNewBooking({ guest: '', room: '', checkInDate: '', checkOutDate: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      await API.put(`/bookings/${id}/${action}`);
      toast.success(`${action.charAt(0).toUpperCase() + action.slice(1)} successful`);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || `Action failed`);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Confirmed': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'In-House': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Completed': return 'bg-slate-50 text-slate-600 border-slate-100';
      case 'Cancelled': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = b.guest?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         b.room?.roomNumber.includes(searchTerm);
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Reservation Log</h1>
          <p className="text-slate-500 text-sm">Monitor and manage all bookings</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2 w-fit"
        >
          <Plus size={18} />
          <span>New Booking</span>
        </button>
      </div>

      {/* New Booking Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Assign New Booking</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-red-500 transition-colors">
                <XCircle size={24} />
              </button>
            </div>
            <form onSubmit={handleCreateBooking} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Select Guest</label>
                <select 
                  required
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none bg-white"
                  value={newBooking.guest}
                  onChange={(e) => setNewBooking({...newBooking, guest: e.target.value})}
                >
                  <option value="">Choose a guest...</option>
                  {guests.map(g => (
                    <option key={g._id} value={g._id}>{g.name} ({g.email})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Assign Room (Vacant Only)</label>
                <select 
                  required
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none bg-white"
                  value={newBooking.room}
                  onChange={(e) => setNewBooking({...newBooking, room: e.target.value})}
                >
                  <option value="">Choose a room...</option>
                  {rooms.map(r => (
                    <option key={r._id} value={r._id}>Room {r.roomNumber} - {r.type} (${r.price})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Check In</label>
                  <input
                    type="date"
                    required
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                    value={newBooking.checkInDate}
                    onChange={(e) => setNewBooking({...newBooking, checkInDate: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Check Out</label>
                  <input
                    type="date"
                    required
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                    value={newBooking.checkOutDate}
                    onChange={(e) => setNewBooking({...newBooking, checkOutDate: e.target.value})}
                  />
                </div>
              </div>
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full btn-primary py-3 rounded-xl flex items-center justify-center gap-2 mt-2"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'Confirm Booking'}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 bg-white outline-none transition-all"
            placeholder="Search by guest or room number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="relative">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-600 hover:bg-slate-50 transition-all font-semibold"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
            </svg>
            <span>Filters</span>
          </button>

          {showFilters && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 p-4 animate-in fade-in zoom-in-95 duration-200">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Booking Status</label>
                <div className="flex flex-col gap-1">
                  {['All', 'Confirmed', 'In-House', 'Completed', 'Cancelled'].map(s => (
                    <button
                      key={s}
                      onClick={() => {
                        setStatusFilter(s);
                        setShowFilters(false);
                      }}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${statusFilter === s ? 'bg-primary-50 text-primary-600' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      {s}
                      {statusFilter === s && <CheckCircle2 size={14} className="text-primary-600" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-white rounded-2xl border border-slate-100 animate-pulse"></div>
          ))
        ) : (
          filteredBookings.map((booking) => (
            <div key={booking._id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col lg:flex-row items-center gap-6">
              <div className="flex items-center gap-4 flex-1">
                <div className={`p-3 rounded-xl ${getStatusStyle(booking.status).split(' ')[0]}`}>
                  <CalendarCheck className={getStatusStyle(booking.status).split(' ')[1]} size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">{booking.guest?.name || 'Unknown Guest'}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500 uppercase tracking-widest mt-1">
                    <span className="font-bold text-slate-700">Room {booking.room?.roomNumber}</span>
                    <span className="text-slate-300">•</span>
                    <span>{booking.room?.type}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 lg:gap-8 flex-2 bg-slate-50 lg:bg-transparent p-3 lg:p-0 rounded-xl w-full lg:w-auto">
                <div className="text-center">
                  <p className="text-xs text-slate-400 font-medium uppercase mb-1">Check In</p>
                  <p className="font-semibold text-slate-700">{format(new Date(booking.checkInDate), 'dd MMM yyyy')}</p>
                </div>
                <ArrowRight className="text-slate-300" size={16} />
                <div className="text-center">
                  <p className="text-xs text-slate-400 font-medium uppercase mb-1">Check Out</p>
                  <p className="font-semibold text-slate-700">{format(new Date(booking.checkOutDate), 'dd MMM yyyy')}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 w-full lg:w-auto justify-between lg:justify-end">
                <div className={`px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-tight ${getStatusStyle(booking.status)}`}>
                  {booking.status}
                </div>
                
                <div className="flex gap-2">
                  {booking.status === 'Confirmed' && (
                    <button 
                      onClick={() => handleAction(booking._id, 'checkin')}
                      className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors border border-emerald-100"
                      title="Check In"
                    >
                      <CheckCircle2 size={18} />
                    </button>
                  )}
                  {booking.status === 'In-House' && (
                    <button 
                      onClick={() => handleAction(booking._id, 'checkout')}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-blue-100"
                      title="Check Out"
                    >
                      <LogOut size={18} />
                    </button>
                  )}
                  {(booking.status === 'Confirmed') && (
                    <button 
                      onClick={() => handleAction(booking._id, 'cancel')}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-100"
                      title="Cancel Booking"
                    >
                      <XCircle size={18} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Bookings;
