import React from 'react';
import { motion } from 'framer-motion';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { resetPassword } from '../services/auth.service';
import FormError from '../components/FormError';

const schema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters')
});

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  async function onSubmit(values) {
    try {
      await resetPassword(token, values.newPassword);
      alert('Password reset. Please login.');
      navigate('/login');
    } catch (err) {
      alert(err?.response?.data?.message || 'Reset failed');
    }
  }

  if (!token) return <div className="max-w-md mx-auto mt-12 bg-white p-6 rounded shadow">Invalid reset link</div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto mt-12 bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Reset password</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <input {...register('newPassword')} type="password" placeholder="New password" className="w-full border px-3 py-2 rounded" />
          <FormError message={errors.newPassword?.message} />
        </div>
        <motion.button whileTap={{ scale: 0.98 }} className="w-full bg-blue-700 text-white py-2 rounded" disabled={isSubmitting}>
          {isSubmitting ? 'Resetting...' : 'Reset password'}
        </motion.button>
      </form>
    </motion.div>
  );
}