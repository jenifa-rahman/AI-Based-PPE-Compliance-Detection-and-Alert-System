import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json();

    if (!image) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    // Convert base64 → blob
    const res = await fetch(image);
    const blob = await res.blob();

    const formData = new FormData();
    formData.append("file", blob, "upload.jpg");

    // Get token from localStorage (sent from client)
    const token = request.headers.get("authorization");

    const backend = await fetch("http://127.0.0.1:8000/detect/upload", {
      method: "POST",
      headers: {
        ...(token ? { Authorization: token } : {}),
      },
      body: formData,
    });

    const data = await backend.json();

    if (!backend.ok) {
      return NextResponse.json({ error: data.detail || "Detection failed" }, { status: backend.status });
    }

    return NextResponse.json(data, { status: 200 });

  } catch (error) {
    console.error("Detect Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
