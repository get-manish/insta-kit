import { NextResponse } from "next/server";
import { igRequest, getSessionData } from "@/lib/ig";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { sessionId, threadId, itemId } = body;

    if (!sessionId || !threadId || !itemId) {
      return NextResponse.json(
        { error: "Session ID, Thread ID, and Item ID are required" },
        { status: 400 },
      );
    }

    const { csrf } = getSessionData(sessionId);
    const url = `https://www.instagram.com/api/v1/direct_v2/threads/${threadId}/items/${itemId}/delete/`;

    const data = (await igRequest(url, sessionId, {
      method: "POST",
      body: `_csrftoken=${csrf}`,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    })) as any;

    if (data.status === "fail") {
      return NextResponse.json({ error: data.message || "API Error" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Unsend proxy error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
