import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Stethoscope, 
  Building2, 
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
  TrendingUp,
  TrendingDown,
  RefreshCw
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const DashboardCards = () => {
  const [stats, setStats] = useState({
    totalDoctors: 0,
    totalPatients: 0,
    totalDepartments: 0,
    totalAppointments: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await adminAPI.getDashboardStats();
      const data = response.data || response.stats || response;
      setStats(data);
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      setError('Failed to load dashboard statistics');
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      title: 'Total Doctors',
      value: stats?.totalDoctors || 0,
      icon: Stethoscope,
      color: 'teal',
      trend: 12,
      trendDirection: 'up'
    },
    {
      title: 'Total Patients',
      value: stats?.totalPatients || 0,
      icon: Users,
      color: 'green',
      trend: 8,
      trendDirection: 'up'
    },
    {
      title: 'Total Departments',
      value: stats?.totalDepartments || 0,
      icon: Building2,
      color: 'purple',
      trend: 0,
      trendDirection: 'neutral'
    },
    {
      title: 'Total Appointments',
      value: stats?.totalAppointments || 0,
      icon: Calendar,
      color: 'indigo',
      trend: 15,
      trendDirection: 'up'
    },
    {
      title: "Today's Appointments",
      value: stats?.todayAppointments || 0,
      icon: Clock,
      color: 'orange',
      trend: 5,
      trendDirection: 'up'
    },
    {
      title: 'Pending Appointments',
      value: stats?.pendingAppointments || 0,
      icon: Activity,
      color: 'yellow',
      trend: -3,
      trendDirection: 'down'
    },
    {
      title: 'Completed Appointments',
      value: stats?.completedAppointments || 0,
      icon: CheckCircle,
      color: 'green',
      trend: 20,
      trendDirection: 'up'
    },
    {
      title: 'Cancelled Appointments',
      value: stats?.cancelledAppointments || 0,
      icon: XCircle,
      color: 'red',
      trend: -2,
      trendDirection: 'down'
    },
  ];

  const colorClasses = {
    teal: 'bg-teal-50 text-teal-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    orange: 'bg-orange-50 text-orange-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    red: 'bg-red-50 text-red-600',
  };

  const trendColors = {
    up: 'text-green-600',
    down: 'text-red-600',
    neutral: 'text-gray-600',
  };

  const TrendIcon = ({ direction }) => {
    if (direction === 'up') return <TrendingUp size={15} className="text-green-600 shrink-0" />;
    if (direction === 'down') return <TrendingDown size={15} className="text-red-600 shrink-0" />;
    return null;
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
        {[...Array(8)].map((_, index) => (
          <div key={index} className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-100">
            <div className="animate-pulse">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="h-4 bg-gray-200 rounded w-24 mb-2.5"></div>
                  <div className="h-7 sm:h-8 bg-gray-200 rounded w-16"></div>
                </div>
                <div className="w-11 h-11 sm:w-12 sm:h-12 bg-gray-200 rounded-xl shrink-0"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 sm:p-6 text-center">
        <p className="text-sm sm:text-base text-red-600">{error}</p>
        <button 
          onClick={fetchDashboardStats}
          className="mt-4 px-4 py-2 text-sm bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex justify-end mb-3.5 sm:mb-4">
        <button
          onClick={fetchDashboardStats}
          className="w-full sm:w-auto justify-center px-4 py-2 bg-teal-50 text-teal-600 rounded-lg hover:bg-teal-100 hover:shadow-xs transition-all flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw size={15} className="shrink-0" />
          <span className="text-xs sm:text-sm font-medium">Refresh Stats</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
        {cards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -4, scale: 1.01 }}
            className="group bg-white rounded-xl p-4 sm:p-6 shadow-sm hover:shadow-lg border border-gray-100 hover:border-teal-300 transition-all duration-300 min-w-0"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-medium text-gray-600 group-hover:text-gray-800 transition-colors truncate">
                  {card.title}
                </p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1 truncate">
                  {Number(card.value || 0).toLocaleString()}
                </p>
                {card.trend !== 0 && (
                  <div className="flex items-center flex-wrap gap-1 mt-2">
                    <TrendIcon direction={card.trendDirection} />
                    <span className={`text-xs sm:text-sm font-medium ${trendColors[card.trendDirection]}`}>
                      {Math.abs(card.trend)}%
                    </span>
                    <span className="text-[11px] sm:text-xs text-gray-500">vs last month</span>
                  </div>
                )}
              </div>
              <div className={`p-2.5 sm:p-3 rounded-xl shrink-0 group-hover:scale-110 transition-transform duration-300 ${colorClasses[card.color]}`}>
                <card.icon className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default DashboardCards;