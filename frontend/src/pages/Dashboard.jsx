import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [state, setState] = useState({
    message: '',
    loading: true,
    error: false
  });

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        const res = await api.get('/api/protected/resource');
        if (mounted) setState({ message: res.data?.message || 'Protected data loaded', loading: false, error: false });
      } catch (e) {
        if (mounted) setState({ message: 'Could not load protected resource', loading: false, error: true });
      }
    };
    fetchData();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="max-w-3xl mx-auto mt-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="mt-2 text-gray-600">Welcome, <span className="font-medium text-black">{user?.email || user?.id}</span></p>
      <div className={`mt-6 p-6 rounded-lg shadow-sm border ${state.error ? 'bg-red-50 border-red-100 text-red-700' : 'bg-white border-gray-100'}`}>
        {state.loading ? (
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span>Loading secure data...</span>
          </div>
        ) : (
          <p>{state.message}</p>
        )}
      </div>
    </div>
  );
}