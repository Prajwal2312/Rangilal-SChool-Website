import { NextResponse } from 'next/server';

const cleanEnv = (val) =>
  (val || '')
    .trim()
    .replace(/^['"]|['"]$/g, '');

const cleanText = (val, maxLen) =>
  String(val || '')
    .trim()
    .replace(/[<>]/g, '')
    .slice(0, maxLen);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL).replace(/\/+$/, '');
  const supabaseAnonKey = cleanEnv(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );

  let isValidUrl = false;
  try {
    isValidUrl = Boolean(
      supabaseUrl &&
      !supabaseUrl.includes('placeholder.supabase.co') &&
      new URL(supabaseUrl).protocol === 'https:'
    );
  } catch {
    isValidUrl = false;
  }

  if (!isValidUrl || !supabaseAnonKey || supabaseAnonKey === 'anon' || supabaseAnonKey === 'placeholder-anon-key') {
    return NextResponse.json(
      {
        code: 'CONFIG_MISSING',
        error: 'Supabase environment variables are not configured on the server.',
      },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { code: 'INVALID_BODY', error: 'Invalid request payload.' },
      { status: 400 }
    );
  }

  const student = cleanText(body?.student, 100);
  const grade = cleanText(body?.grade, 40);
  const guardian = cleanText(body?.guardian, 100);
  const phone = cleanText(body?.phone, 20);
  const email = cleanText(body?.email, 120);
  const message = cleanText(body?.message, 1000);

  if (!student || !grade || !guardian || !phone) {
    return NextResponse.json(
      { code: 'VALIDATION_ERROR', error: 'Student name, grade, guardian name, and phone number are required.' },
      { status: 400 }
    );
  }

  if (phone.length < 5 || phone.length > 20) {
    return NextResponse.json(
      { code: 'INVALID_PHONE', error: 'Phone number must be between 5 and 20 characters.' },
      { status: 400 }
    );
  }

  if (email && !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { code: 'INVALID_EMAIL', error: 'Please provide a valid email address.' },
      { status: 400 }
    );
  }

  const payload = {
    student,
    grade,
    guardian,
    phone,
    email: email || null,
    message: message || null,
  };

  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/enquiries`, {
      method: 'POST',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });

    if (res.ok) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const rawText = await res.text();
    const isHtmlOrHibernating =
      res.status === 526 ||
      res.status >= 500 ||
      rawText.includes('<!DOCTYPE html') ||
      rawText.includes('hibernation-pool');

    if (isHtmlOrHibernating) {
      return NextResponse.json(
        {
          code: 'DB_UNAVAILABLE',
          error: 'The Supabase database service is temporarily paused or unreachable. Please restore the Supabase project or try again later.',
        },
        { status: 503 }
      );
    }

    let parsedMsg = 'Could not save enquiry.';
    try {
      const errJson = JSON.parse(rawText);
      if (errJson?.message) parsedMsg = errJson.message;
    } catch {
      // Keep default message if response is non-JSON
    }

    return NextResponse.json(
      { code: 'DB_ERROR', error: parsedMsg },
      { status: res.status >= 400 && res.status < 500 ? res.status : 502 }
    );
  } catch {
    return NextResponse.json(
      {
        code: 'DB_UNAVAILABLE',
        error: 'Unable to connect to the database server. Please try again later.',
      },
      { status: 503 }
    );
  }
}
