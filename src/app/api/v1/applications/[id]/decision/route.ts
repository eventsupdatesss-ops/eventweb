// src/app/api/v1/applications/[id]/decision/route.ts
import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      error: {
        code: 'ORGANIZER_PORTAL_OFF',
        message: 'Organizer Portal is temporarily offline. Application decisions are paused.',
      },
    },
    { status: 503 }
  );
}
