import React, { useState, useEffect } from 'react';
import { TrendingUp, CalendarCheck, Users, BedDouble, ArrowRight, Filter, Receipt, CheckCircle2 } from '../components/Icons';
import API from '../services/api';
import toast from 'react-hot-toast';

const Reports = () => {
  const [reportData, setReportData] = useState({
    totalRevenue: 0,
    totalBookings: 0,
    guestsCount: 0,
    recentTransactions: []
  });
  const [loading, setLoading] = useState(true);
  const [txFilter, setTxFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      const [roomsRes, guestsRes, bookingsRes] = await Promise.all([
        API.get('/rooms'),
        API.get('/guests'),
        API.get('/bookings')
      ]);

      const bookings = bookingsRes.data.data;
      const guests = guestsRes.data.data;

      const totalRevenue = bookings.reduce((acc, b) => acc + (b.paymentStatus === 'Paid' ? b.totalAmount : 0), 0);

      setReportData({
        totalRevenue,
        totalBookings: bookings.length,
        guestsCount: guests.length,
        recentTransactions: bookings
      });
    } catch (error) {
      toast.error('Failed to generate reports');
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    const headers = ['Guest', 'Room', 'Amount', 'Date', 'Status'];
    const rows = reportData.recentTransactions.map(b => [
      b.guest?.name,
      b.room?.roomNumber,
      b.totalAmount,
      new Date(b.createdAt).toLocaleDateString(),
      b.paymentStatus
    ]);

    let csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "hotel_report.csv");
    document.body.appendChild(link);
    link.click();
    toast.success('Report exported to CSV');
  };

  const exportToJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reportData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "hotel_report.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    toast.success('Report exported to JSON');
  };

  const filteredTransactions = reportData.recentTransactions.filter(tx => 
    txFilter === 'All' || tx.paymentStatus === txFilter
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Business Analytics</h1>
          <p className="text-slate-500 text-sm">Deep dive into hotel performance and revenue</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportToCSV} className="px-4 py-2 border border-slate-200 rounded-xl bg-white text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all flex items-center gap-2">
            Export CSV
          </button>
          <button onClick={exportToJSON} className="px-4 py-2 border border-slate-200 rounded-xl bg-white text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all flex items-center gap-2">
            Export JSON
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">Total Revenue</p>
          <h3 className="text-3xl font-bold text-emerald-600">${reportData.totalRevenue.toFixed(2)}</h3>
          <div className="flex items-center gap-1 text-emerald-500 text-xs mt-2 font-bold">
            <TrendingUp size={14} /> +12% from last month
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">Active Guests</p>
          <h3 className="text-3xl font-bold text-slate-800">{reportData.guestsCount}</h3>
          <p className="text-slate-400 text-xs mt-2 font-medium">In-house database</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">Bookings Count</p>
          <h3 className="text-3xl font-bold text-slate-800">{reportData.totalBookings}</h3>
          <p className="text-slate-400 text-xs mt-2 font-medium">Total life-time</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Recent Revenue Flow</h2>
            <div className="relative">
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl bg-white text-slate-600 hover:bg-slate-50 transition-all font-semibold"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                </svg>
                <span>Filters</span>
              </button>

              {showFilters && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 p-4 animate-in fade-in zoom-in-95 duration-200">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Transaction Status</label>
                    <div className="flex flex-col gap-1">
                      {['All', 'Paid', 'Unpaid'].map(f => (
                        <button
                          key={f}
                          onClick={() => {
                            setTxFilter(f);
                            setShowFilters(false);
                          }}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${txFilter === f ? 'bg-primary-50 text-primary-600' : 'text-slate-600 hover:bg-slate-50'}`}
                        >
                          {f}
                          {txFilter === f && <CheckCircle2 size={14} className="text-primary-600" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="p-0 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                  <th className="px-6 py-4">Transaction Details</th>
                  <th className="px-6 py-4 text-center">Amount</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredTransactions.map((tx, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-800">{tx.guest?.name}</p>
                      <p className="text-xs text-slate-400">Room {tx.room?.roomNumber} • {tx.room?.type}</p>
                    </td>
                    <td className="px-6 py-4 text-center font-bold text-slate-700">
                      ${tx.totalAmount}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                        tx.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'
                      }`}>
                        {tx.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-xs text-slate-500 font-medium">
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-slate-400 font-medium italic">
                      No transactions found for this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
