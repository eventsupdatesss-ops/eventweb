// src/app/api/v1/events/route.ts
import { NextResponse } from 'next/server';
import { DataService } from '@/services/dataService';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city') || undefined;
    const category = searchParams.get('category') || undefined;
    const search = searchParams.get('search') || undefined;

    const events = await DataService.getPublicEvents({ city, category, search });
    return NextResponse.json({ data: events });
  } catch (error: any) {
    return NextResponse.json(
      { error: { code: 'EVENTS_FETCH_FAILED', message: error.message || 'Failed to fetch events' } },
      { status: 500 }
    );
  }
}

export async function POST() {
  return NextResponse.json(
    {
      error: {
        code: 'ORGANIZER_PORTAL_OFF',
        message: 'Organizer Portal is temporarily offline. Event creation is currently paused.',
      },
    },
    { status: 503 }
  );
}
