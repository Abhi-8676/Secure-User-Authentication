import React from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { forgotPassword } from '../services/auth.service';
import FormError from '../components/FormError';

const schema = z.object({
  email: z.string().email('Invalid email')
});

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });
  const [message, setMessage] = React.useState(null);

  async function onSubmit(values) {
    try {
      await forgotPassword(values.email);
      setMessage('If that account exists, you will receive a reset email.');
    } catch (err) {
      setMessage('Failed to send reset email');
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto mt-12 bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Forgot password</h2>
      {message && <div className="mb-3 text-sm">{message}</div>}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <input {...register('email')} placeholder="Email" className="w-full border px-3 py-2 rounded" />
          <FormError message={errors.email?.message} />
        </div>
        <motion.button whileTap={{ scale: 0.98 }} className="w-full bg-yellow-600 text-white py-2 rounded" disabled={isSubmitting}>
          {isSubmitting ? 'Sending...' : 'Send reset email'}
        </motion.button>
      </form>
    </motion.div>
  );
}