import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const conversion = await prisma.conversion.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        progress: true,
        outputFileName: true,
        outputFileUrl: true,
        outputFileSize: true,
        error: true,
        processingMs: true,
      },
    });

    if (!conversion) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json(conversion);
  } catch (error) {
    console.error('Job status error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

