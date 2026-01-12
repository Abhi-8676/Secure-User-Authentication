import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../contexts/AuthContext';
import FormError from '../components/FormError';

const schema = z.object({
  email: z.string().email({ message: 'Invalid email' }),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const from = loc.state?.from?.pathname || '/dashboard';

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema)
  });

  async function onSubmit(values) {
    try {
      await login(values.email, values.password);
      navigate(from, { replace: true });
    } catch (err) {
      // nicer error message handling
      const msg = err?.response?.data?.message || err.message || 'Login failed';
      throw new Error(msg);
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="max-w-md mx-auto mt-12 bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Login</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <input {...register('email')} className="w-full border px-3 py-2 rounded" placeholder="Email" />
          <FormError message={errors.email?.message} />
        </div>
        <div>
          <input {...register('password')} type="password" className="w-full border px-3 py-2 rounded" placeholder="Password" />
          <FormError message={errors.password?.message} />
        </div>
        <motion.button whileTap={{ scale: 0.98 }} type="submit" disabled={isSubmitting} className="w-full bg-blue-600 text-white py-2 rounded">
          {isSubmitting ? 'Logging in...' : 'Login'}
        </motion.button>
      </form>
      <div className="mt-4 flex justify-between text-sm">
        <Link to="/forgot-password" className="text-blue-600">Forgot password?</Link>
        <Link to="/register" className="text-blue-600">Create account</Link>
      </div>
    </motion.div>
  );
}