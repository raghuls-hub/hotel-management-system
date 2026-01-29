import React, { useState, useEffect } from 'react';
import { Brush, CheckCircle, Clock, AlertTriangle, RefreshCw } from '../components/Icons';
import API from '../services/api';
import toast from 'react-hot-toast';
const Housekeeping = () => {
  const [tasks, setTasks] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tasksRes, roomsRes, staffRes] = await Promise.all([
        API.get('/housekeeping'),
        API.get('/rooms'),
        API.get('/staff')
      ]);
      setTasks(tasksRes.data.data);
      setRooms(roomsRes.data.data);
      setStaff(staffRes.data.data.filter(s => s.role === 'housekeeping'));
    } catch (error) {
      toast.error('Failed to load housekeeping data');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status, assignedTo) => {
    try {
      const payload = {};
      if (status) payload.status = status;
      if (assignedTo !== undefined) payload.assignedTo = assignedTo;

      await API.put(`/housekeeping/${id}`, payload);
      if (status) toast.success(`Task marked as ${status}`);
      if (assignedTo) toast.success(`Staff assigned successfully`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Completed': return <CheckCircle size={18} className="text-emerald-500" />;
      case 'In Progress': return <Clock size={18} className="text-blue-500" />;
      case 'Pending': return <AlertTriangle size={18} className="text-amber-500" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Housekeeping Dashboard</h1>
          <p className="text-slate-500 text-sm">Track room readiness and cleaning schedules</p>
        </div>
        <button onClick={fetchData} className="p-2 text-slate-500 hover:text-primary-600 transition-colors">
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-700 mb-2">Active Tasks</h2>
          {loading ? (
            [1, 2].map(i => <div key={i} className="h-20 bg-white rounded-2xl animate-pulse"></div>)
          ) : (
            tasks.map(task => (
              <div key={task._id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="bg-slate-50 p-3 rounded-xl text-slate-600">
                    <Brush size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Room {task.room?.roomNumber}</h3>
                    <p className="text-sm text-slate-500">{task.task}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className={`hidden md:flex flex-col items-end ${task.status === 'Completed' ? 'opacity-50 grayscale' : ''}`}>
                    <span className="text-xs text-slate-400 uppercase font-bold tracking-tighter">Assigned To</span>
                    <select 
                      className={`text-xs font-bold bg-transparent border-none outline-none text-slate-700 ${task.status === 'Completed' ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                      value={task.assignedTo?._id || ''}
                      onChange={(e) => updateStatus(task._id, null, e.target.value)}
                      disabled={task.status === 'Completed'}
                    >
                      <option value="">Unassigned</option>
                      {staff.map(s => (
                        <option key={s._id} value={s._id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
                    {getStatusIcon(task.status)}
                    <span className="text-xs font-bold text-slate-700">{task.status}</span>
                  </div>

                  <div className="flex gap-2">
                    {task.status === 'Pending' && (
                      <button 
                        onClick={() => updateStatus(task._id, 'In Progress')}
                        className="px-3 py-1.5 text-xs font-bold bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        Start
                      </button>
                    )}
                    {task.status === 'In Progress' && (
                      <button 
                        onClick={() => updateStatus(task._id, 'Completed')}
                        className="px-3 py-1.5 text-xs font-bold bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                      >
                        Finish
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
          {tasks.length === 0 && !loading && (
            <div className="bg-white p-12 text-center rounded-2xl border-2 border-dashed border-slate-100">
              <Brush className="mx-auto text-slate-200 mb-4" size={48} />
              <p className="text-slate-400 font-medium">No active tasks at the moment</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-700 mb-2">Room Readiness</h2>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-2 overflow-y-auto max-h-[600px]">
            {rooms.map(room => (
              <div key={room._id} className="p-4 flex items-center justify-between hover:bg-slate-50 rounded-xl transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                    {room.roomNumber}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-700">{room.type}</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">{room.status}</p>
                  </div>
                </div>
                <div className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest border ${
                  room.cleaningStatus === 'Clean' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                  room.cleaningStatus === 'Dirty' ? 'bg-red-50 text-red-600 border-red-100' :
                  'bg-blue-50 text-blue-600 border-blue-100'
                }`}>
                  {room.cleaningStatus}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Housekeeping;
