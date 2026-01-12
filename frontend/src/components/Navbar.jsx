import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white shadow">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link to="/" className="font-bold text-lg">AuthDemo</Link>
        </div>
        <div>
          {user ? (
            <div className="flex items-center gap-4">
              <Link to="/sessions" className="text-sm text-gray-700">Sessions</Link>
              <span className="text-sm text-gray-600">Signed in</span>
              <button onClick={logout} className="bg-red-500 text-white px-3 py-1 rounded">Logout</button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-sm text-blue-600">Login</Link>
              <Link to="/register" className="text-sm text-blue-600">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}