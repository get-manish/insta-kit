import { NextResponse } from "next/server";
import { igRequest } from "@/lib/ig";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { sessionId, cursor } = body;

    if (!sessionId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    // thread_message_limit=1 prevents massive bloat payloads inside the macro array natively conserving memory.
    let url =
      "https://www.instagram.com/api/v1/direct_v2/inbox/?persistentBadging=true&folder=0&thread_message_limit=1";
    if (cursor) {
      url += `&cursor=${cursor}`;
    }

    const data = (await igRequest(url, sessionId)) as any;

    // Safety check - IG sometimes returns status fail
    if (data.status === "fail") {
      return NextResponse.json({ error: data.message || "API Error" }, { status: 400 });
    }

    return NextResponse.json({
      threads: data.inbox?.threads || [],
      has_older: data.inbox?.has_older,
      oldest_cursor: data.inbox?.oldest_cursor,
    });
  } catch (error: any) {
    console.error("Inbox proxy error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
