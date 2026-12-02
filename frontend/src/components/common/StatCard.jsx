import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const StatCard = ({
  title = 'Metric',
  value = 0,
  icon: Icon,
  color = 'teal',
  trend = 0,
  trendDirection = 'neutral',
}) => {
  const colorClasses = {
    teal: 'bg-teal-50 text-teal-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    blue: 'bg-blue-50 text-blue-600',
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

  const TrendIcon =
    trendDirection === 'up'
      ? TrendingUp
      : trendDirection === 'down'
      ? TrendingDown
      : Minus;

  const iconBgColor = colorClasses[color] || colorClasses.teal;

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      className="group bg-white rounded-xl p-4 sm:p-5 lg:p-6 shadow-sm hover:shadow-lg border border-gray-100 hover:border-teal-300 transition-all duration-300"
    >
      {/* Metric Content and Icon Display Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs sm:text-sm font-medium text-gray-600 group-hover:text-gray-900 transition-colors truncate">
            {title}
          </p>
          <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1 tracking-tight">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>

          {/* Trend Delta Indicator */}
          {trend !== 0 && (
            <div className="flex flex-wrap items-center gap-1 mt-2">
              <TrendIcon size={15} className={`shrink-0 ${trendColors[trendDirection]}`} />
              <span
                className={`text-xs sm:text-sm font-medium ${trendColors[trendDirection]}`}
              >
                {Math.abs(trend)}%
              </span>
              <span className="text-[11px] sm:text-xs text-gray-500">vs last month</span>
            </div>
          )}
        </div>

        {/* Metric Icon Container */}
        {Icon && (
          <div className={`p-2.5 sm:p-3 rounded-xl shrink-0 group-hover:scale-110 transition-transform duration-300 ${iconBgColor}`}>
            <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;