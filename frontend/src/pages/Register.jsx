import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../contexts/AuthContext';
import FormError from '../components/FormError';

const schema = z.object({
  name: z.string().min(1, 'Name required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

export default function Register() {
  const { register: regUser } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  async function onSubmit(values) {
    try {
      await regUser(values);
      navigate('/login');
    } catch (err) {
      // show server-side error
      alert(err?.response?.data?.message || err.message || 'Registration failed');
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto mt-12 bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Create account</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <input {...register('name')} placeholder="Full name" className="w-full border px-3 py-2 rounded" />
          <FormError message={errors.name?.message} />
        </div>
        <div>
          <input {...register('email')} placeholder="Email" className="w-full border px-3 py-2 rounded" />
          <FormError message={errors.email?.message} />
        </div>
        <div>
          <input {...register('password')} type="password" placeholder="Password" className="w-full border px-3 py-2 rounded" />
          <FormError message={errors.password?.message} />
        </div>
        <motion.button whileTap={{ scale: 0.98 }} className="w-full bg-green-600 text-white py-2 rounded" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Register'}
        </motion.button>
      </form>
    </motion.div>
  );
}