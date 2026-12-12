// src/app/login/page.tsx
import { redirect } from 'next/navigation';

export default async function LoginRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const params = await searchParams;
  if (params.role === 'organizer') {
    redirect('/organizer/login');
  }
  redirect('/vendor/login');
}
