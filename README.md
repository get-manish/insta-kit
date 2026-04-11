This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

1->fill the data like all the media like photos videos and audios in the photo/video section , reels in the reels section and links in the links section and also in the main dashboard show like a profile picture and name below.

2->filter on the basis of that the you sent and recieved and all a dropdown component.

3-> construct a unsend api similar to this import { NextResponse } from 'next/server';
import { igRequest, getSessionData } from '@/lib/ig';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { sessionId, threadId, itemId } = body;

    if (!sessionId || !threadId || !itemId) {
      return NextResponse.json({ error: 'Session ID, Thread ID, and Item ID are required' }, { status: 400 });
    }

    const { csrf } = getSessionData(sessionId);
    const url = `https://www.instagram.com/api/v1/direct_v2/threads/${threadId}/items/${itemId}/delete/`;

    const data = await igRequest(url, sessionId, {
      method: 'POST',
      body: `_csrftoken=${csrf}`,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    if (data.status === 'fail') {
      return NextResponse.json({ error: data.message || 'API Error' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Unsend proxy error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

4-> and some cross platform interactions to bulk and select with select all and make sure only selectabe those which are sent and it should be interactable on touchscreen and platform like computers too

5->implement a auth