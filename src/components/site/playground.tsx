'use client';
import { useEffect } from 'react';
import { init } from '@/lib/playground';

// All motion, sound, Ember and the video modal; the server-rendered page works without it.
export function Playground() {
  useEffect(() => init(), []);
  return null;
}
