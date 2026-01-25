import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  // TEMPORARY: Skip middleware completely for testing
  return NextResponse.next();
  
  /* Everything below is commented out for testing
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  // Create Supabase client with cookie handling
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: any) {
          request.cookies.set({
            name,
            value,
            ...options,
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({
            name,
            value,
            ...options,
          });
        },
        remove(name: string, options: any) {
          request.cookies.set({
            name,
            value: "",
            ...options,
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({
            name,
            value: "",
            ...options,
          });
        },
      },
    }
  );

  // Protected routes that require authentication
  const protectedRoutes = [
    "/dashboard",
    "/setup",
    "/team",
    "/wallets",
    "/profile",
  ];

  const isProtectedRoute = protectedRoutes.some((route) =>
    request.nextUrl.pathname.startsWith(route)
  );

  // Auth routes that should redirect if already authenticated
  const authRoutes = ["/login", "/register"];

  if (isProtectedRoute) {
    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      console.log("🔍 Middleware: Checking session for route:", request.nextUrl.pathname, {
        hasSession: !!session,
        userId: session?.user?.id,
        error: sessionError?.message,
      });

      if (!session) {
        console.log("❌ Middleware: No session, redirecting to login");
        // Redirect to login if not authenticated
        const redirectUrl = new URL("/login", request.url);
        redirectUrl.searchParams.set("redirect", request.nextUrl.pathname);
        return NextResponse.redirect(redirectUrl);
      }

      console.log("✅ Middleware: Session found, allowing access");

      // Check if email is confirmed (if email confirmation is enabled)
      // Note: For testing, we'll allow unconfirmed emails but log a warning
      if (session.user && !session.user.email_confirmed_at) {
        console.warn("⚠️ User email not confirmed:", session.user.email);
        // For now, allow access but you can uncomment below to enforce email confirmation
        // const redirectUrl = new URL("/verify-email", request.url);
        // return NextResponse.redirect(redirectUrl);
      }

      // Allow access - don't check team_members_relation here
      // That will be handled by API routes if needed
    } catch (error) {
      console.error("❌ Middleware error:", error);
      // On error, redirect to login
      const redirectUrl = new URL("/login", request.url);
      return NextResponse.redirect(redirectUrl);
    }
  }

  // Redirect authenticated users away from auth pages
  if (authRoutes.includes(request.nextUrl.pathname)) {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      console.log("🔍 Middleware: Checking auth route:", request.nextUrl.pathname, {
        hasSession: !!session,
        userId: session?.user?.id,
      });

      if (session) {
        console.log("✅ Middleware: User authenticated, redirecting to dashboard");
        // Redirect to dashboard if already authenticated
        return NextResponse.redirect(new URL("/dashboard", request.url));
      } else {
        console.log("❌ Middleware: No session on auth route, allowing access");
      }
    } catch (error) {
      console.error("❌ Middleware error:", error);
    }
  }

  return response;
  */
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
