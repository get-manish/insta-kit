(async () => {
    const username = 'manish5557t';
    const password = 'Ranveer@Snig';
    const userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

    const res1 = await fetch('https://www.instagram.com/', { headers: { 'User-Agent': userAgent } });
    let setCookies = res1.headers.getSetCookie ? res1.headers.getSetCookie() : (res1.headers.get('set-cookie') || '').split(', ');
    
    let csrfToken = '';
    const cookiesObj = {};
    setCookies.forEach(cookieStr => {
      const match = cookieStr.split(';')[0].match(/([^=]+)=(.+)/);
      if (match) {
        cookiesObj[match[1].trim()] = match[2].trim();
        if (match[1].trim() === 'csrftoken') csrfToken = match[2].trim();
      }
    });

    console.log("CSRF Token:", csrfToken);
    
    const timestamp = Math.floor(Date.now() / 1000);
    const encPassword = `#PWD_INSTAGRAM_BROWSER:0:${timestamp}:${password}`;

    const params = new URLSearchParams();
    params.append('username', username);
    params.append('enc_password', encPassword);
    params.append('queryParams', '{}');
    params.append('optIntoOneTap', 'false');

    const cookieHeader = Object.entries(cookiesObj).map(([k, v]) => `${k}=${v}`).join('; ');

    const loginRes = await fetch('https://www.instagram.com/api/v1/web/accounts/login/ajax/', {
        method: 'POST',
        headers: {
          'User-Agent': userAgent,
          'X-CSRFToken': csrfToken,
          'Content-Type': 'application/x-www-form-urlencoded',
          'X-Requested-With': 'XMLHttpRequest',
          'X-Instagram-AJAX': '1',
          'X-IG-App-ID': '936619743392459',
          'Origin': 'https://www.instagram.com',
          'Referer': 'https://www.instagram.com/',
          'Cookie': cookieHeader
        },
        body: params.toString()
    });

    const text = await loginRes.text();
    console.log("Response:", loginRes.status, text);
})();
