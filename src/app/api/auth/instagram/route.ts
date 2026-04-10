import { NextResponse } from 'next/server';
import { InstagramScraper } from '@/lib/instagram-scraper';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { sessionid } = body;

    // Validate payloads locally (basic existence and string length validation)
    if (!sessionid || typeof sessionid !== 'string' || sessionid.length < 10) {
      return NextResponse.json({ error: "Invalid session payload format." }, { status: 400 });
    }

    // Verify session validity via proxy checker avoiding dead logins
    const isValid = await InstagramScraper.verifySession(sessionid);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid or expired Instagram Session ID." }, { status: 401 });
    }

    const response = NextResponse.json({ 
       success: true, 
       sessionId: sessionid 
    }, { status: 200 });

    // Storing as an HttpOnly server-side Next.js Cookie
    response.cookies.set('ig_session_secure', sessionid, { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production',
      path: '/'
    });

    return response;
    
  } catch (error: any) {
    console.error("IG Session Error:", error);
    return NextResponse.json({ error: "Internal Server Error during session storage" }, { status: 500 });
  }
}
