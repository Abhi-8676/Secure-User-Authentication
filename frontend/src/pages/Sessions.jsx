import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getSessions, revokeSession } from '../services/auth.service';
import { useAuth } from '../contexts/AuthContext';

export default function Sessions() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revoking, setRevoking] = useState(null);
  const { logout } = useAuth();

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const s = await getSessions();
        if (mounted) setSessions(s);
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => (mounted = false);
  }, []);

  async function onRevoke(id) {
    setRevoking(id);
    try {
      await revokeSession(id);
      // if current session was revoked, the backend clears cookie — log out locally
      // We'll optimistically remove the session from UI
      setSessions((prev) => prev.filter((p) => p.id !== id));
      // if revoked current session, logout call might be needed — best-effort
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to revoke session');
    } finally {
      setRevoking(null);
    }
  }

  if (loading) return <div className="text-center p-6">Loading sessions...</div>;

  return (
    <div className="max-w-3xl mx-auto mt-8">
      <h2 className="text-xl font-semibold mb-4">Active sessions</h2>
      {sessions.length === 0 && <div className="p-4 bg-white rounded shadow">No sessions found.</div>}
      <div className="space-y-3">
        {sessions.map((s) => (
          <motion.div key={s.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-white rounded shadow flex justify-between items-center">
            <div>
              <div className="text-sm text-gray-700">Created: {new Date(s.createdAt).toLocaleString()}</div>
              <div className="text-sm text-gray-500">Expires: {new Date(s.expiresAt).toLocaleString()}</div>
              <div className="text-sm text-gray-500">IP: {s.createdByIp || 'unknown'}</div>
              <div className="text-sm text-gray-500">Revoked: {s.revoked ? 'yes' : 'no'}</div>
            </div>
            <div>
              {!s.revoked && (
                <motion.button whileTap={{ scale: 0.98 }} onClick={() => onRevoke(s.id)} disabled={revoking === s.id} className="bg-red-500 text-white px-3 py-1 rounded">
                  {revoking === s.id ? 'Revoking...' : 'Revoke'}
                </motion.button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}