import React from 'react';

export default function FormError({ message }) {
  if (!message) return null;
  return <div className="text-sm text-red-600 mt-1">{message}</div>;
}