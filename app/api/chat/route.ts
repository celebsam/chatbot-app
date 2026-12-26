const DEFAULT_FLASK_API_URL = "http://127.0.0.1:5000";

export async function POST(request: Request) {
  let payload: unknown;
  let backendResponse: Response;

  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { error: "A JSON request is required." },
      { status: 400 },
    );
  }

  try {
    const backendUrl = new URL(
      "/api/chat",
      process.env.FLASK_API_URL ?? DEFAULT_FLASK_API_URL,
    );

    backendResponse = await fetch(backendUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { error: "The chat backend is unavailable." },
      { status: 502 },
    );
  }

  try {
    const data: unknown = await backendResponse.json();
    return Response.json(data, { status: backendResponse.status });
  } catch {
    return Response.json(
      { error: "The chat backend returned an invalid response." },
      { status: 502 },
    );
  }
}
