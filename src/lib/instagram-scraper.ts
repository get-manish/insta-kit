export class InstagramScraper {
  /**
   * Performs an ultra-lightweight verification ping against an Instagram proxy route 
   * to guarantee the sessionid actively resolves against their database.
   */
  public static async verifySession(sessionid: string): Promise<boolean> {
    try {
      const res = await fetch("https://www.instagram.com/accounts/edit/?__a=1&__d=dis", {
        headers: {
          'Cookie': `sessionid=${sessionid};`,
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'X-IG-App-ID': '936619743392459',
          'X-Requested-With': 'XMLHttpRequest'
        }
      });
      
      const data = await res.json().catch(() => null);
      
      // If the response contains form_data (which includes user info), it's a valid session.
      // If the sessionid is invalid, Instagram typically bounces 302 or returns an empty payload.
      if (res.ok && data && data.form_data) {
        return true;
      }
      return false;
    } catch {
      // Return false on network block or parsing error
      return false;
    }
  }
}
