import { BedDouble, Plus, Search, MoreVertical, XCircle, Loader2, Edit2, Check } from '../components/Icons';
import API from '../services/api';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [filter, setFilter] = useState({ type: 'All', status: 'All' });
  const [showFilters, setShowFilters] = useState(false);
  
  const [newRoom, setNewRoom] = useState({
    roomNumber: '',
    type: 'Single',
    price: '',
    description: ''
  });

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await API.get('/rooms');
      setRooms(res.data.data);
    } catch (error) {
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingRoom) {
        await API.put(`/rooms/${editingRoom._id}`, newRoom);
        toast.success('Room updated successfully');
      } else {
        await API.post('/rooms', newRoom);
        toast.success('Room created successfully');
      }
      handleCloseModal();
      fetchRooms();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (room) => {
    setEditingRoom(room);
    setNewRoom({
      roomNumber: room.roomNumber,
      type: room.type,
      price: room.price,
      description: room.description || ''
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingRoom(null);
    setNewRoom({ roomNumber: '', type: 'Single', price: '', description: '' });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Vacant': return 'bg-emerald-100 text-emerald-700';
      case 'Occupied': return 'bg-blue-100 text-blue-700';
      case 'Maintenance': return 'bg-amber-100 text-amber-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.roomNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         room.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filter.type === 'All' || room.type === filter.type;
    const matchesStatus = filter.status === 'All' || room.status === filter.status;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Room Inventory</h1>
          <p className="text-slate-500 text-sm">Manage and track your hotel rooms</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2 w-fit"
        >
          <Plus size={18} />
          <span>Add New Room</span>
        </button>
      </div>

      {/* Add Room Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">{editingRoom ? 'Modify Room Details' : 'New Room Entry'}</h2>
              <button 
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-red-500 transition-colors"
              >
                <XCircle size={24} />
              </button>
            </div>
            <form onSubmit={handleCreateRoom} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Room Number</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="e.g. 301"
                  value={newRoom.roomNumber}
                  onChange={(e) => setNewRoom({...newRoom, roomNumber: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Type</label>
                  <select 
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none bg-white"
                    value={newRoom.type}
                    onChange={(e) => setNewRoom({...newRoom, type: e.target.value})}
                  >
                    <option>Single</option>
                    <option>Double</option>
                    <option>Suite</option>
                    <option>Deluxe</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Price/Night ($)</label>
                  <input
                    type="number"
                    required
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                    placeholder="150"
                    value={newRoom.price}
                    onChange={(e) => setNewRoom({...newRoom, price: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Description (Optional)</label>
                <textarea
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none h-24 resize-none"
                  placeholder="Mention room highlights..."
                  value={newRoom.description}
                  onChange={(e) => setNewRoom({...newRoom, description: e.target.value})}
                />
              </div>
                <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full btn-primary py-3 rounded-xl flex items-center justify-center gap-2 mt-2"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : (editingRoom ? 'Update Room' : 'Save Room')}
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
            placeholder="Search room number or type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="relative">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-600 hover:bg-slate-50 transition-all"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
            </svg>
            <span>Filters</span>
          </button>

          {showFilters && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 p-4 animate-in fade-in zoom-in-95 duration-200">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Room Type</label>
                  <div className="flex flex-wrap gap-2">
                    {['All', 'Single', 'Double', 'Suite', 'Deluxe'].map(t => (
                      <button
                        key={t}
                        onClick={() => setFilter({...filter, type: t})}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter.type === t ? 'bg-primary-600 text-white shadow-md shadow-primary-200' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Room Status</label>
                  <div className="flex flex-wrap gap-2">
                    {['All', 'Vacant', 'Occupied', 'Maintenance'].map(s => (
                      <button
                        key={s}
                        onClick={() => setFilter({...filter, status: s})}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter.status === s ? 'bg-primary-600 text-white shadow-md shadow-primary-200' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-50">
                  <button 
                    onClick={() => setShowFilters(false)}
                    className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(idx => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm animate-pulse h-48"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredRooms.map((room) => (
            <div key={room._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden group">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl bg-slate-50 text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-colors duration-300`}>
                    <BedDouble size={24} />
                  </div>
                  <button onClick={() => handleEdit(room)} className="text-slate-400 hover:text-primary-600 p-2 hover:bg-primary-50 rounded-lg transition-all">
                    <Edit2 size={20} />
                  </button>
                </div>
                
                <h3 className="text-lg font-bold text-slate-800">Room {room.roomNumber}</h3>
                <p className="text-slate-500 text-sm mb-4">{room.type}</p>
                
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${getStatusColor(room.status)}`}>
                    {room.status}
                  </span>
                  <p className="text-lg font-bold text-primary-600">${room.price}<span className="text-xs text-slate-400 font-normal">/night</span></p>
                </div>
              </div>
            </div>
          ))}
          {filteredRooms.length === 0 && (
            <div className="col-span-full py-12 text-center bg-white rounded-2xl border-2 border-dashed border-slate-200">
              <div className="inline-flex p-4 rounded-full bg-slate-50 text-slate-400 mb-4">
                <Search size={32} />
              </div>
              <h3 className="text-lg font-semibold text-slate-600">No rooms found</h3>
              <p className="text-slate-400">Try adjusting your search criteria</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Rooms;
