import { notFound } from 'next/navigation';
import { adminEnabled } from '../../../../keystatic.config';
import KeystaticApp from '../keystatic';

export default function Page() {
  if (!adminEnabled) notFound();
  return <KeystaticApp />;
}
