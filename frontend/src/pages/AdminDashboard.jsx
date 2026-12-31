import { useEffect, useState } from 'react';
import api from '../api';
import Navbar from '../components/Navbar';
import { Users, FileBarChart, Plus, Search, Pencil, UserX, X } from 'lucide-react';

const formatDuration = (minutes = 0) => {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}h ${mins}m`;
};

const formatTime = (dateStr) => {
  if (!dateStr) return 'Active';
  return new Date(dateStr).toLocaleTimeString('en-LK', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getCurrentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export default function AdminDashboard() {
  const [tab, setTab] = useState('employees'); // 'employees' | 'reports'
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Modal state for Add / Edit Employee
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    employeeId: '',
    fullName: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    tempPassword: '',
  });

  // Report state
  const [reportEmployeeId, setReportEmployeeId] = useState('');
  const [reportMonth, setReportMonth] = useState(getCurrentMonth());
  const [reportData, setReportData] = useState(null);

  const fetchEmployees = async (q = '') => {
    try {
      const { data } = await api.get(`/employees${q ? `?search=${encodeURIComponent(q)}` : ''}`);
      setEmployees(data);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to load employees' });
    }
  };

  useEffect(() => {
    fetchEmployees(search);
  }, [search]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      employeeId: '',
      fullName: '',
      email: '',
      phone: '',
      department: '',
      designation: '',
      tempPassword: '',
    });
    setShowModal(true);
  };

  const openEditModal = (emp) => {
    setEditingId(emp._id);
    setForm({
      employeeId: emp.employeeId,
      fullName: emp.fullName,
      email: emp.email,
      phone: emp.phone || '',
      department: emp.department || '',
      designation: emp.designation || '',
      tempPassword: '',
    });
    setShowModal(true);
  };

  const handleSaveEmployee = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      if (editingId) {
        await api.put(`/employees/${editingId}`, form);
        setMessage({ type: 'success', text: 'Employee updated successfully' });
      } else {
        await api.post('/employees', form);
        setMessage({ type: 'success', text: 'Employee created successfully' });
      }
      setShowModal(false);
      fetchEmployees(search);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Operation failed' });
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Are you sure you want to deactivate this employee?')) return;
    try {
      await api.patch(`/employees/${id}/deactivate`);
      setMessage({ type: 'success', text: 'Employee deactivated' });
      fetchEmployees(search);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to deactivate' });
    }
  };

  const handleGenerateReport = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      const { data } = await api.get(
        `/attendance/report?employeeId=${reportEmployeeId}&month=${reportMonth}`
      );
      setReportData(data);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to fetch report' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-200 pb-3">
          <button
            onClick={() => setTab('employees')}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${
              tab === 'employees'
                ? 'bg-amber-500 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            Employees
          </button>
          <button
            onClick={() => setTab('reports')}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${
              tab === 'reports'
                ? 'bg-amber-500 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <FileBarChart className="w-4 h-4" />
            Attendance Report
          </button>
        </div>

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

        {/* Employees Tab */}
        {tab === 'employees' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by employee name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <button
                onClick={openAddModal}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
              >
                <Plus className="w-4 h-4" />
                Add Employee
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-6 py-3 font-medium">ID</th>
                    <th className="px-6 py-3 font-medium">Full Name</th>
                    <th className="px-6 py-3 font-medium">Email & Phone</th>
                    <th className="px-6 py-3 font-medium">Department</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                        No employees found.
                      </td>
                    </tr>
                  ) : (
                    employees.map((emp) => (
                      <tr key={emp._id}>
                        <td className="px-6 py-3 font-medium text-slate-800">{emp.employeeId}</td>
                        <td className="px-6 py-3">
                          <p className="font-medium text-slate-800">{emp.fullName}</p>
                          <p className="text-xs text-slate-500">{emp.designation}</p>
                        </td>
                        <td className="px-6 py-3">
                          <p className="text-slate-700">{emp.email}</p>
                          <p className="text-xs text-slate-500">{emp.phone || '—'}</p>
                        </td>
                        <td className="px-6 py-3 text-slate-700">{emp.department || '—'}</td>
                        <td className="px-6 py-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              emp.isActive
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {emp.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-right space-x-2">
                          <button
                            onClick={() => openEditModal(emp)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          {emp.isActive && (
                            <button
                              onClick={() => handleDeactivate(emp._id)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                              title="Deactivate"
                            >
                              <UserX className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {tab === 'reports' && (
          <div className="space-y-6">
            <form
              onSubmit={handleGenerateReport}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row gap-4 items-end"
            >
              <div className="flex-1 w-full">
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Employee</label>
                <select
                  required
                  value={reportEmployeeId}
                  onChange={(e) => setReportEmployeeId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="">-- Choose an employee --</option>
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.employeeId} - {emp.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="w-full sm:w-48">
                <label className="block text-sm font-medium text-slate-700 mb-1">Month</label>
                <input
                  type="month"
                  required
                  value={reportMonth}
                  onChange={(e) => setReportMonth(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold transition"
              >
                Generate Report
              </button>
            </form>

            {reportData && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800">{reportData.employee.fullName}</h3>
                    <p className="text-sm text-slate-500">
                      {reportData.employee.employeeId} • Month: {reportData.month}
                    </p>
                  </div>
                  <div className="bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl">
                    <p className="text-xs text-amber-700">Monthly Total</p>
                    <p className="text-xl font-bold text-amber-800">
                      {formatDuration(reportData.monthlyTotalMinutes)}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-6 py-3 font-medium">Date</th>
                        <th className="px-6 py-3 font-medium">Sessions</th>
                        <th className="px-6 py-3 font-medium">Total Hours</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reportData.dailyReport.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="px-6 py-8 text-center text-slate-500">
                            No attendance records for this month.
                          </td>
                        </tr>
                      ) : (
                        reportData.dailyReport.map((day) => (
                          <tr key={day.date}>
                            <td className="px-6 py-3 font-medium text-slate-800">{day.date}</td>
                            <td className="px-6 py-3 space-y-1">
                              {day.sessions.map((s) => (
                                <div key={s._id} className="text-xs text-slate-600">
                                  {formatTime(s.checkIn)} — {formatTime(s.checkOut)} (
                                  {formatDuration(s.durationMinutes)})
                                </div>
                              ))}
                            </td>
                            <td className="px-6 py-3 font-semibold text-slate-800">
                              {formatDuration(day.totalMinutes)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Add/Edit Employee Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">
                {editingId ? 'Edit Employee' : 'Add New Employee'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Employee ID *</label>
                  <input
                    required
                    disabled={Boolean(editingId)}
                    value={form.employeeId}
                    onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                    placeholder="EMP-001"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
                  <input
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Designation</label>
                  <input
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              {!editingId && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Temporary Password * (min 6 chars)
                  </label>
                  <input
                    type="text"
                    required
                    value={form.tempPassword}
                    onChange={(e) => setForm({ ...form, tempPassword: e.target.value })}
                    placeholder="Temp@123"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold"
                >
                  {editingId ? 'Save Changes' : 'Create Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}