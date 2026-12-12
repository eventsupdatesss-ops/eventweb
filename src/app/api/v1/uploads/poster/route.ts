// src/app/api/v1/uploads/poster/route.ts
import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { getSession } from '@/lib/auth';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { isSupabaseServiceConfigured } from '@/services/dataService';

const ALLOWED_POSTER_MIME = ['image/jpeg', 'image/png', 'image/webp'];

function sanitizeExt(filename: string, mimeType: string): string {
  const extFromName = path.extname(filename).toLowerCase().replace(/[^a-z0-9.]/g, '');
  if (extFromName) return extFromName;
  if (mimeType === 'image/png') return '.png';
  if (mimeType === 'image/webp') return '.webp';
  return '.jpg';
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'admin' && session.role !== 'organizer')) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Admin or Organizer authentication required.' } },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: { code: 'NO_FILE', message: 'No poster image provided.' } },
        { status: 400 }
      );
    }

    if (!ALLOWED_POSTER_MIME.includes(file.type)) {
      return NextResponse.json(
        {
          error: {
            code: 'UNSUPPORTED_FILE_TYPE',
            message: 'Poster upload accepts JPG, PNG, or WEBP image files.',
          },
        },
        { status: 415 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = sanitizeExt(file.name, file.type);
    const objectName = `posters/${crypto.randomUUID()}${ext}`;

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const bucketName = 'event-posters';

        const { data: bucketInfo } = await admin.storage.getBucket(bucketName);
        if (!bucketInfo) {
          await admin.storage.createBucket(bucketName, { public: true });
        }

        const { error: uploadError } = await admin.storage
          .from(bucketName)
          .upload(objectName, bytes, {
            contentType: file.type,
            upsert: true,
          });

        if (!uploadError) {
          const { data: publicUrlData } = admin.storage
            .from(bucketName)
            .getPublicUrl(objectName);

          return NextResponse.json({
            data: {
              path: objectName,
              url: publicUrlData.publicUrl,
              storage: 'supabase',
              fileName: file.name,
            },
          });
        }
      } catch {
        // Fallback to local public/uploads/posters if storage fails
      }
    }

    const safeFilename = `${crypto.randomUUID()}${ext}`;
    const absDir = path.join(process.cwd(), 'public', 'uploads', 'posters');
    await mkdir(absDir, { recursive: true });
    await writeFile(path.join(absDir, safeFilename), bytes);

    return NextResponse.json({
      data: {
        path: `posters/${safeFilename}`,
        url: `/uploads/posters/${safeFilename}`,
        storage: 'local',
        fileName: file.name,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Poster upload failed';
    return NextResponse.json(
      { error: { code: 'UPLOAD_FAILED', message } },
      { status: 500 }
    );
  }
}

