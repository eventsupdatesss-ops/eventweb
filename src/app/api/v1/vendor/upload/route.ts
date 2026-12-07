// src/app/api/v1/vendor/upload/route.ts
import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { getSession } from '@/lib/auth';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { isSupabaseServiceConfigured } from '@/services/dataService';

const ALLOWED_AADHAR_MIME = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const ALLOWED_PRODUCT_MIME = ['image/jpeg', 'image/png', 'image/webp'];

function sanitizeExt(filename: string, mimeType: string): string {
  const extFromName = path.extname(filename).toLowerCase().replace(/[^a-z0-9.]/g, '');
  if (extFromName) return extFromName;
  if (mimeType === 'application/pdf') return '.pdf';
  if (mimeType === 'image/png') return '.png';
  if (mimeType === 'image/webp') return '.webp';
  return '.jpg';
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'vendor') {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Please sign in as a vendor to upload files.' } },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const kind = String(formData.get('kind') || 'product');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: { code: 'NO_FILE', message: 'No file provided.' } },
        { status: 400 }
      );
    }

    if (!['aadhar', 'product'].includes(kind)) {
      return NextResponse.json(
        { error: { code: 'INVALID_KIND', message: 'Upload kind must be aadhar or product.' } },
        { status: 400 }
      );
    }

    const allowedMimes = kind === 'aadhar' ? ALLOWED_AADHAR_MIME : ALLOWED_PRODUCT_MIME;
    if (!allowedMimes.includes(file.type)) {
      return NextResponse.json(
        {
          error: {
            code: 'UNSUPPORTED_FILE_TYPE',
            message:
              kind === 'aadhar'
                ? 'Aadhaar upload accepts JPG, PNG, WEBP, or PDF files.'
                : 'Product images accept JPG, PNG, or WEBP files.',
          },
        },
        { status: 415 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = sanitizeExt(file.name, file.type);
    const emailSlug = (session.email || session.phone || session.userId)
      .replace(/[^a-z0-9]/gi, '_')
      .toLowerCase();
    const objectName = `${emailSlug}/${kind}/${crypto.randomUUID()}${ext}`;

    // Upload to Supabase Storage when configured
    if (isSupabaseServiceConfigured()) {
      const admin = createAdminSupabaseClient();
      const bucketName = 'vendor-assets';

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

      if (uploadError) {
        return NextResponse.json(
          { error: { code: 'SUPABASE_UPLOAD_FAILED', message: uploadError.message } },
          { status: 500 }
        );
      }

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

    // Local sandbox fallback: write into public/uploads/<kind>/
    const safeFilename = `${crypto.randomUUID()}${ext}`;
    const relDir = path.join('uploads', kind);
    const absDir = path.join(process.cwd(), 'public', relDir);
    await mkdir(absDir, { recursive: true });
    await writeFile(path.join(absDir, safeFilename), bytes);

    return NextResponse.json({
      data: {
        path: `${kind}/${safeFilename}`,
        url: `/uploads/${kind}/${safeFilename}`,
        storage: 'local',
        fileName: file.name,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Upload failed';
    return NextResponse.json(
      { error: { code: 'UPLOAD_FAILED', message } },
      { status: 500 }
    );
  }
}
