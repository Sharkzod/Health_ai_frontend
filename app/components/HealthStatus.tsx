import React, { useState, useEffect } from 'react';
import { botApiClient } from '@/app/services/botApi';

export const HealthStatus: React.FC = () => {
  const [status, setStatus] = useState<'healthy' | 'unhealthy' | 'checking'>('checking');

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const health = await botApiClient.health.check();
        setStatus(health.status === 'healthy' ? 'healthy' : 'unhealthy');
      } catch {
        setStatus('unhealthy');
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = () => {
    switch (status) {
      case 'healthy': return 'bg-emerald-500';
      case 'unhealthy': return 'bg-red-500';
      case 'checking': return 'bg-yellow-500 animate-pulse';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'healthy': return 'Online';
      case 'unhealthy': return 'Offline';
      case 'checking': return 'Checking...';
      default: return 'Unknown';
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <div className={`w-2 h-2 rounded-full ${getStatusColor()}`}></div>
      <span className="text-sm text-gray-600 font-medium">{getStatusText()}</span>
    </div>
  );
};