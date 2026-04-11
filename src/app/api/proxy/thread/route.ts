import { NextResponse } from 'next/server';
import { igRequest } from '@/lib/ig';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { sessionId, threadId, cursor } = body;

    if (!sessionId || !threadId) {
      return NextResponse.json({ error: 'Session ID and Thread ID are required' }, { status: 400 });
    }

    let url = `https://www.instagram.com/api/v1/direct_v2/threads/${threadId}/`;
    if (cursor) {
      url += `?cursor=${cursor}`;
    }

    const data = await igRequest(url, sessionId);

    if (data.status === 'fail') {
      return NextResponse.json({ error: data.message || 'API Error' }, { status: 400 });
    }

    console.log(data)
    return NextResponse.json({
      items: data.thread.items || [],
      has_older: data.thread.has_older,
      oldest_cursor: data.thread.oldest_cursor,
    });

  } catch (error: any) {
    console.error('Thread proxy error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
