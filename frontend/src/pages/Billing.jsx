import React, { useState, useEffect } from 'react';
import { CreditCard, Receipt, QrCode, CheckCircle, XCircle, Loader2 } from '../components/Icons';
import { QRCodeSVG } from 'qrcode.react';
import API from '../services/api';
import toast from 'react-hot-toast';

const Billing = () => {
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bill, setBill] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await API.get('/bookings');
      // Only show bookings that are In-House or Completed but Unpaid
      setBookings(res.data.data.filter(b => (b.status === 'In-House' || b.status === 'Completed') && b.paymentStatus === 'Unpaid'));
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const generateBill = async (booking) => {
    try {
      setIsProcessing(true);
      setSelectedBooking(booking);
      const res = await API.post('/bills/generate', { bookingId: booking._id });
      setBill(res.data.data);
    } catch (error) {
      toast.error('Error generating bill');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayment = async (status) => {
    try {
      setIsProcessing(true);
      await API.put(`/bills/${bill._id}/pay`, { status: status === 'success' ? 'Paid' : 'Unpaid' });
      
      if (status === 'success') {
        toast.success('Payment successful! Invoice generated.');
        setBill(null);
        setSelectedBooking(null);
        setShowPayment(false);
        fetchBookings();
      } else {
        toast.error('Payment failed. Please try again.');
        setShowPayment(false);
      }
    } catch (error) {
      toast.error('Payment processing error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Billing & Payments</h1>
        <p className="text-slate-500 text-sm">Process checkout payments and generate invoices</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-700">Pending Bills</h2>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-50">
            {bookings.map(booking => (
              <button 
                key={booking._id} 
                onClick={() => generateBill(booking)}
                className={`w-full text-left p-5 hover:bg-slate-50 transition-colors flex items-center justify-between group ${selectedBooking?._id === booking._id ? 'bg-primary-50 ring-2 ring-primary-500 ring-inset' : ''}`}
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-slate-100 text-slate-500 group-hover:bg-white transition-colors">
                    <Receipt size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">{booking.guest?.name}</h3>
                    <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">Room {booking.room?.roomNumber} • {booking.status}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-800">${booking.totalAmount}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Amount Due</p>
                </div>
              </button>
            ))}
            {bookings.length === 0 && !loading && (
              <div className="p-12 text-center text-slate-400">
                No pending bills to process.
              </div>
            )}
          </div>
        </div>

        <div className="relative">
          {bill ? (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="bg-primary-600 p-6 text-white">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">Invoice Preview</h2>
                  <CreditCard size={24} />
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-primary-100 text-xs uppercase tracking-widest mb-1">Guest Name</p>
                    <p className="text-lg font-semibold">{bill.guest?.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-primary-100 text-xs uppercase tracking-widest mb-1">Bill Date</p>
                    <p className="text-sm">{new Date(bill.billDate).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Base Room Charges</span>
                    <span>${bill.baseAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Tax (12% GST)</span>
                    <span>${bill.taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Discounts</span>
                    <span className="text-emerald-500">-${bill.discountAmount.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
                    <span className="font-bold text-slate-800">Total Payable</span>
                    <span className="text-2xl font-bold text-primary-600">${bill.totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                {!showPayment ? (
                  <button 
                    onClick={() => setShowPayment(true)}
                    className="w-full btn-primary py-4 rounded-xl shadow-lg"
                  >
                    Proceed to Payment
                  </button>
                ) : (
                  <div className="space-y-6 text-center animate-in fade-in duration-500">
                    <div className="p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center gap-4">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <QrCode size={16} />
                        Scan to Pay via UPI
                      </p>
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                        <QRCodeSVG value={`upi://pay?pa=grandstay@upi&pn=GrandStayHotel&am=${bill.totalAmount}&cu=USD`} size={180} />
                      </div>
                      <p className="text-sm font-semibold text-slate-700 font-mono">grandstay@upi</p>
                    </div>

                    <div className="flex gap-4">
                      <button 
                        onClick={() => handlePayment('success')}
                        disabled={isProcessing}
                        className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-xl transition-all shadow-md group"
                      >
                        {isProcessing ? <Loader2 className="animate-spin" /> : <CheckCircle size={20} className="group-hover:scale-125 transition-transform" />}
                        Success
                      </button>
                      <button 
                        onClick={() => handlePayment('failed')}
                        disabled={isProcessing}
                        className="flex-1 flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-xl transition-all shadow-md group"
                      >
                         {isProcessing ? <Loader2 className="animate-spin" /> : <XCircle size={20} className="group-hover:scale-125 transition-transform" />}
                        Failed
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-slate-300 mb-4 shadow-sm">
                <Receipt size={32} />
              </div>
              <h3 className="text-slate-600 font-bold text-lg">No Item Selected</h3>
              <p className="text-slate-400 max-w-[250px] mt-1">Select a pending bill from the list to preview invoice and process payment</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Billing;
