import { NextResponse } from 'next/server';
import { getAppConfig, saveAppConfig } from '@/lib/api-helper';

export async function GET() {
  try {
    const config = getAppConfig();
    return NextResponse.json({ success: true, config });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const config = saveAppConfig(body);
    return NextResponse.json({ success: true, config });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
