import type { NextRequest } from "next/server";
import { getAuth } from "@/lib/auth/server";

// Solo el panel pasa por acá; la tienda pública no se toca.
export default function proxy(request: NextRequest) {
  return getAuth().middleware({ loginUrl: "/auth/sign-in" })(request);
}

export const config = {
  matcher: ["/admin/:path*"],
};
