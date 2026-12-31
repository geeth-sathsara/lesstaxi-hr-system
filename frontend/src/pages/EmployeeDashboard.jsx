import { useEffect, useState } from 'react';
import api from '../api';
import Navbar from '../components/Navbar';
import { Clock, LogIn, LogOut, Calendar } from 'lucide-react';

const formatDuration = (minutes = 0) => {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}h ${mins}m`;
};

const formatTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleTimeString('en-LK', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

export default function EmployeeDashboard() {
  const [data, setData] = useState({
    today: '',
    isCheckedIn: false,
    activeSession: null,
    todayTotalMinutes: 0,
    todaySessions: [],
    history: [],
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchAttendance = async () => {
    try {
      const res = await api.get('/attendance/my');
      setData(res.data);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to load attendance' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const handleCheckIn = async () => {
    setActionLoading(true);
    setMessage({ type: '', text: '' });
    try {
      await api.post('/attendance/check-in');
      setMessage({ type: 'success', text: 'Checked in successfully!' });
      await fetchAttendance();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Check-in failed' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    setMessage({ type: '', text: '' });
    try {
      await api.post('/attendance/check-out');
      setMessage({ type: 'success', text: 'Checked out successfully!' });
      await fetchAttendance();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Check-out failed' });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {message.text && (
          <div
            className={`p-3.5 rounded-lg text-sm border ${
              message.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Top Check-in / Check-out Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-sm text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              Today: {data.today || '—'}
            </p>
            <h2 className="text-2xl font-bold text-slate-800 mt-1">
              {data.isCheckedIn ? 'Currently Checked In' : 'Currently Checked Out'}
            </h2>
            <p className="text-sm text-slate-600 mt-1 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-500" />
              Total worked today: <span className="font-semibold">{formatDuration(data.todayTotalMinutes)}</span>
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleCheckIn}
              disabled={actionLoading || data.isCheckedIn || loading}
              className="px-6 py-3 rounded-xl font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 transition"
            >
              <LogIn className="w-4 h-4" />
              Check In
            </button>
            <button
              onClick={handleCheckOut}
              disabled={actionLoading || !data.isCheckedIn || loading}
              className="px-6 py-3 rounded-xl font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" />
              Check Out
            </button>
          </div>
        </div>

        {/* Today's Sessions */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="font-semibold text-slate-800">Today&apos;s Activity</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-medium">Session</th>
                  <th className="px-6 py-3 font-medium">Check In</th>
                  <th className="px-6 py-3 font-medium">Check Out</th>
                  <th className="px-6 py-3 font-medium">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.todaySessions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-6 text-center text-slate-500">
                      No sessions recorded today.
                    </td>
                  </tr>
                ) : (
                  data.todaySessions.map((s, idx) => (
                    <tr key={s._id}>
                      <td className="px-6 py-3 font-medium text-slate-700">#{data.todaySessions.length - idx}</td>
                      <td className="px-6 py-3 text-slate-700">{formatTime(s.checkIn)}</td>
                      <td className="px-6 py-3 text-slate-700">
                        {s.checkOut ? (
                          formatTime(s.checkOut)
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700 font-medium">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3 text-slate-700">
                        {s.checkOut ? formatDuration(s.durationMinutes) : 'In progress'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Full History */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="font-semibold text-slate-800">Attendance History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Check In</th>
                  <th className="px-6 py-3 font-medium">Check Out</th>
                  <th className="px-6 py-3 font-medium">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.history.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-6 text-center text-slate-500">
                      No attendance history yet.
                    </td>
                  </tr>
                ) : (
                  data.history.map((s) => (
                    <tr key={s._id}>
                      <td className="px-6 py-3 font-medium text-slate-700">{s.date}</td>
                      <td className="px-6 py-3 text-slate-700">{formatTime(s.checkIn)}</td>
                      <td className="px-6 py-3 text-slate-700">{s.checkOut ? formatTime(s.checkOut) : 'Active'}</td>
                      <td className="px-6 py-3 text-slate-700">
                        {s.checkOut ? formatDuration(s.durationMinutes) : 'In progress'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}