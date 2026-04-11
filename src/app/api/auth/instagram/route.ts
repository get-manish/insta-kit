import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36';

    // 1. GET INITIAL CSRF TOKEN
    // We hit the login page first to get a valid 'csrftoken' and 'mid'
    const initRes = await fetch('https://www.instagram.com/accounts/login/', {
      headers: { 'User-Agent': USER_AGENT }
    });

    const initialCookies = initRes.headers.getSetCookie().join('; ');
    const csrfToken = initialCookies.match(/csrftoken=([^;]+)/)?.[1] || '';

    // 2. THE LOGIN POST
    const loginRes = await fetch('https://www.instagram.com/api/v1/web/accounts/login/ajax/', {
      method: 'POST',
      headers: {
        'Accept': '*/*',
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-CSRFToken': csrfToken,
        'X-IG-App-ID': '936619743392459',
        'X-ASBD-ID': '129477',
        'X-Instagram-AJAX': '1',
        'X-Requested-With': 'XMLHttpRequest',
        'Referer': 'https://www.instagram.com/accounts/login/',
        'Cookie': initialCookies,
        'User-Agent': USER_AGENT,
      },
      body: new URLSearchParams({
        username: username,
        // Encryption version 10 is the 2026 standard for browser-based logins
        enc_password: `#PWD_INSTAGRAM_BROWSER:10:${Math.floor(Date.now() / 1000)}:${password}`,
        queryParams: "{}",
        optIntoOneTap: "false"
      })
    });

    const data = await loginRes.json();

    // 3. CHECK FOR SUCCESS & EXTRACT SESSION ID
    if (data.authenticated === true) {
      const responseCookies = loginRes.headers.getSetCookie();
      const sessionId = responseCookies
        .find(c => c.includes('sessionid='))
        ?.split('sessionid=')[1]
        ?.split(';')[0];

      return NextResponse.json({
        success: true,
        sessionid: sessionId
      });
    }

    // 4. HANDLE FAILURES (Checkpoints/Wrong Password)
    return NextResponse.json({
      success: false,
      error: data.message || "Authentication failed",
      checkpoint: data.checkpoint_url ? `https://www.instagram.com${data.checkpoint_url}` : null
    }, { status: 401 });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}