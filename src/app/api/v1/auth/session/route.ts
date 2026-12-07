// src/app/api/v1/auth/session/route.ts
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  return NextResponse.json({ data: session });
}

