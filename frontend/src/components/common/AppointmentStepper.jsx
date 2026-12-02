import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Circle, Clock, XCircle } from 'lucide-react';

const STEPS = [
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
];

const STATUS_CONFIG = {
  pending: {
    color: 'text-amber-500 border-amber-500',
    icon: Clock,
    title: 'Awaiting Confirmation',
    description: 'Your appointment is waiting for doctor confirmation',
  },
  confirmed: {
    color: 'text-cyan-500 border-cyan-500',
    icon: CheckCircle,
    title: 'Confirmed by Doctor',
    description: 'Appointment confirmed. Please arrive on time',
  },
  completed: {
    color: 'text-emerald-500 border-emerald-500',
    icon: CheckCircle,
    title: 'Appointment Completed',
    description: 'Appointment has been completed successfully',
  },
  cancelled: {
    color: 'text-red-500 border-red-500',
    icon: XCircle,
    title: 'Appointment Cancelled',
    description: 'This appointment has been cancelled',
  },
};

const AppointmentStepper = ({ status = 'pending' }) => {
  const normalizedStatus = status?.toLowerCase() || 'pending';

  // Early return for cancelled appointments
  if (normalizedStatus === 'cancelled') {
    return (
      <div className="flex items-center gap-3 p-3.5 sm:p-4 bg-red-50 rounded-2xl border border-red-200 hover:border-red-300 hover:shadow-md transition-all duration-300">
        <XCircle className="w-7 h-7 sm:w-8 sm:h-8 text-red-500 flex-shrink-0" />
        <div className="min-w-0">
          <p className="text-sm sm:text-base font-bold text-red-700">Appointment Cancelled</p>
          <p className="text-xs sm:text-sm text-red-600">This appointment has been cancelled</p>
        </div>
      </div>
    );
  }

  const currentStepIndex = Math.max(0, STEPS.findIndex((s) => s.key === normalizedStatus));
  const currentConfig = STATUS_CONFIG[normalizedStatus] || STATUS_CONFIG.pending;
  const StatusIcon = currentConfig.icon;

  return (
    <div className="w-full p-3.5 sm:p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-teal-300 hover:shadow-md transition-all duration-300">
      {/* Progress Track Line and Step Nodes */}
      <div className="flex items-start justify-between relative px-1 sm:px-2">
        <div className="absolute top-4 sm:top-5 left-6 right-6 sm:left-8 sm:right-8 h-0.5 bg-slate-200">
          <div 
            className="h-full bg-teal-500 transition-all duration-500"
            style={{ width: `${(currentStepIndex / (STEPS.length - 1)) * 100}%` }}
          />
        </div>

        {STEPS.map((step, index) => {
          const isActive = index <= currentStepIndex;
          const isCurrent = index === currentStepIndex;

          return (
            <div key={step.key} className="group flex flex-col items-center relative z-10 min-w-[64px] sm:min-w-[80px]">
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: isActive ? 1 : 0.9 }}
                whileHover={{ scale: 1.08 }}
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  isActive
                    ? 'bg-teal-500 border-teal-500 text-white shadow-lg shadow-teal-500/30'
                    : 'bg-white border-slate-300 text-slate-400 group-hover:border-teal-400'
                }`}
              >
                {isActive ? (
                  <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <Circle className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </motion.div>

              <span className={`text-[11px] sm:text-xs font-medium mt-2 text-center ${isActive ? 'text-teal-700' : 'text-slate-400'}`}>
                {step.label}
              </span>

              {isCurrent && (
                <motion.span
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[10px] font-bold text-teal-600 mt-0.5"
                >
                  Current
                </motion.span>
              )}
            </div>
          );
        })}
      </div>

      {/* Active Status Context Box */}
      <div className="mt-4 sm:mt-6 p-3 sm:p-3.5 bg-white rounded-xl border border-slate-100 hover:border-teal-200 hover:shadow-sm transition-all duration-200 flex items-start sm:items-center gap-3">
        <StatusIcon className={`w-5 h-5 flex-shrink-0 mt-0.5 sm:mt-0 ${currentConfig.color}`} />
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-semibold text-slate-900">{currentConfig.title}</p>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-relaxed">{currentConfig.description}</p>
        </div>
      </div>
    </div>
  );
};

export default AppointmentStepper;