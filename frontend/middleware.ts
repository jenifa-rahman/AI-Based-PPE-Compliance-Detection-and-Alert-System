import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// REQUIRED FUNCTION EXPORT
export function middleware(req: NextRequest) {
  const token = req.cookies.get("token");

  // If no token → redirect to login
  if (!token) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  return NextResponse.next();
}

// Configuration for protected routes
export const config = {
  matcher: ["/(protected)/(.*)"],
};
