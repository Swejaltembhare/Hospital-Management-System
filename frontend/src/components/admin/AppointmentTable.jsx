import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Eye, 
  Edit, 
  CheckCircle, 
  XCircle, 
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  RefreshCw
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AppointmentTable = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');
  const itemsPerPage = 5;

  useEffect(() => {
    fetchAppointments();
  }, [currentPage, statusFilter]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        status: statusFilter !== 'all' ? statusFilter : '',
        search: searchTerm
      };

      const response = await adminAPI.getAllAppointments(params);
      const data = response.data || response;
      
      setAppointments(data.appointments || data.data || []);
      setTotalPages(data.pagination?.totalPages || data.pages || 1);
      setTotalItems(data.pagination?.totalItems || data.total || 0);
    } catch (err) {
      console.error('Error fetching appointments:', err);
      setError('Failed to load appointments. Please try again.');
      setAppointments([]);
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchAppointments();
  };

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-blue-100 text-blue-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return badges[status?.toLowerCase()] || 'bg-gray-100 text-gray-700';
  };

  const handleStatusUpdate = async (appointmentId, newStatus) => {
    try {
      await adminAPI.updateAppointmentStatus(appointmentId, newStatus);
      toast.success(`Appointment status updated to ${newStatus}`);
      fetchAppointments();
    } catch (err) {
      console.error('Error updating appointment:', err);
      toast.error('Failed to update appointment status');
    }
  };

  const handleCancel = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      await adminAPI.updateAppointmentStatus(appointmentId, 'cancelled');
      toast.success('Appointment cancelled successfully');
      fetchAppointments();
    } catch (err) {
      console.error('Error cancelling appointment:', err);
      toast.error('Failed to cancel appointment');
    }
  };

  if (loading && appointments.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-teal-600 mx-auto"></div>
          <p className="mt-4 text-sm sm:text-base text-gray-600">Loading appointments...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 sm:p-6 text-center">
        <p className="text-sm sm:text-base text-red-600">{error}</p>
        <button 
          onClick={fetchAppointments}
          className="mt-4 px-4 py-2 text-sm bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full bg-white rounded-xl shadow-sm hover:shadow-lg border border-gray-100 hover:border-teal-300 transition-all duration-300 overflow-hidden"
    >
      <div className="p-4 sm:p-6 border-b border-gray-100">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <h3 className="text-base sm:text-lg font-semibold text-gray-800">
            Appointments {totalItems > 0 && `(${totalItems})`}
          </h3>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilter(e.target.value)}
              className="w-full sm:w-auto px-3.5 sm:px-4 py-2 border border-gray-200 hover:border-teal-400 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-colors cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <div className="relative w-full sm:w-60">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search appointments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 hover:border-teal-400 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-colors"
              />
            </div>

            <button
              onClick={fetchAppointments}
              className="w-full sm:w-auto justify-center px-4 py-2 bg-teal-50 text-teal-600 rounded-lg hover:bg-teal-100 hover:shadow-xs transition-all flex items-center gap-2 cursor-pointer shrink-0"
            >
              <RefreshCw size={15} />
              <span className="text-xs sm:text-sm font-medium">Refresh</span>
            </button>
          </div>
        </div>
      </div>

      <div className="md:hidden divide-y divide-gray-100">
        {appointments.length > 0 ? (
          appointments.map((appointment, index) => (
            <motion.div
              key={appointment._id || index}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.04 }}
              className="p-4 hover:bg-teal-50/40 transition-colors space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {appointment.patient?.user?.fullName || appointment.patient?.fullName || 'Unknown'}
                  </p>
                  {(appointment.patient?.user?.email || appointment.patient?.email) && (
                    <p className="text-xs text-gray-500 truncate">
                      {appointment.patient?.user?.email || appointment.patient?.email}
                    </p>
                  )}
                </div>
                <span className={`px-2.5 py-1 text-[11px] font-medium rounded-full capitalize shrink-0 ${getStatusBadge(appointment.status)}`}>
                  {appointment.status}
                </span>
              </div>

              <div className="text-xs text-gray-600 space-y-1 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <p className="truncate">
                  <span className="font-medium text-gray-700">Doctor:</span> Dr. {appointment.doctor?.user?.fullName || appointment.doctor?.fullName || 'Unknown'}
                  {appointment.doctor?.specialty ? ` (${appointment.doctor.specialty})` : ''}
                </p>
                <p>
                  <span className="font-medium text-gray-700">Department:</span> {appointment.department || 'General'}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span>{new Date(appointment.date).toLocaleDateString()}</span>
                  <span className="font-medium text-teal-700">{appointment.timeSlot}</span>
                </div>
              </div>

              {appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
                <div className="flex items-center gap-2 pt-1">
                  <button 
                    onClick={() => handleStatusUpdate(appointment._id, 'completed')}
                    className="flex-1 py-2 px-3 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle size={15} className="text-green-600" />
                    <span>Complete</span>
                  </button>
                  <button 
                    onClick={() => handleCancel(appointment._id)}
                    className="flex-1 py-2 px-3 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <XCircle size={15} className="text-red-600" />
                    <span>Cancel</span>
                  </button>
                </div>
              )}
            </motion.div>
          ))
        ) : (
          <div className="px-4 py-8 text-center text-gray-500">
            <Clock size={40} className="mx-auto mb-3 text-gray-300" />
            <p className="text-sm">No appointments found</p>
            {searchTerm && (
              <p className="text-xs mt-1">Try adjusting your search or filters</p>
            )}
          </div>
        )}
      </div>
      
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {appointments.length > 0 ? (
              appointments.map((appointment, index) => (
                <motion.tr
                  key={appointment._id || index}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-teal-50/40 transition-colors"
                >
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900">
                      {appointment.patient?.user?.fullName || appointment.patient?.fullName || 'Unknown'}
                    </p>
                    {(appointment.patient?.user?.email || appointment.patient?.email) && (
                      <p className="text-xs text-gray-500">
                        {appointment.patient?.user?.email || appointment.patient?.email}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-600">
                      Dr. {appointment.doctor?.user?.fullName || appointment.doctor?.fullName || 'Unknown'}
                    </p>
                    {appointment.doctor?.specialty && (
                      <p className="text-xs text-gray-500">{appointment.doctor.specialty}</p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-600">
                      {appointment.department || 'General'}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-600">
                      {new Date(appointment.date).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-600">{appointment.timeSlot}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full capitalize ${getStatusBadge(appointment.status)}`}>
                      {appointment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
                        <>
                          <button 
                            onClick={() => handleStatusUpdate(appointment._id, 'completed')}
                            className="p-1.5 hover:bg-green-100 rounded-lg transition-all hover:scale-105 cursor-pointer" 
                            title="Complete"
                          >
                            <CheckCircle size={16} className="text-green-600" />
                          </button>
                          <button 
                            onClick={() => handleCancel(appointment._id)}
                            className="p-1.5 hover:bg-red-100 rounded-lg transition-all hover:scale-105 cursor-pointer" 
                            title="Cancel"
                          >
                            <XCircle size={16} className="text-red-600" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                  <Clock size={48} className="mx-auto mb-3 text-gray-300" />
                  <p>No appointments found</p>
                  {searchTerm && (
                    <p className="text-sm mt-1">Try adjusting your search or filters</p>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalItems > 0 && (
        <div className="px-4 sm:px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-gray-500 text-center sm:text-left">
            Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} appointments
          </p>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-2 border border-gray-200 rounded-lg hover:bg-teal-50 hover:border-teal-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            
            <div className="flex gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs sm:text-sm transition-colors cursor-pointer ${
                      currentPage === pageNum
                        ? 'bg-teal-600 text-white'
                        : 'hover:bg-teal-50 text-gray-600'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-2 border border-gray-200 rounded-lg hover:bg-teal-50 hover:border-teal-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AppointmentTable;