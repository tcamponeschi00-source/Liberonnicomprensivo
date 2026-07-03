// Pannello impostazioni del sito (solo redattore).
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { getSettings } from '@/db';
import SettingsForm from '@/components/SettingsForm';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const user = getCurrentUser();
  if (!user || user.role !== 'redattore') {
    redirect('/login');
  }

  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/dashboard" className="font-sans text-sm text-neutral-500 hover:underline">
        ← Torna alla dashboard
      </Link>
      <h1 className="mt-3 mb-8 font-display font-black text-3xl sm:text-4xl text-ink">
        Impostazioni del sito
      </h1>
      <SettingsForm settings={settings} />
    </div>
  );
}
