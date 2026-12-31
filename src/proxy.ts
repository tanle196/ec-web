import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { ACCESS_TOKEN } from "@/constants/cookies";
import { routing } from "@/i18n/routing";

const PROTECTED_ROUTES = ["/account", "/track-order"];

const handleI18nRouting = createMiddleware(routing);

/** Splits "/vi/account/orders" into its locale and the path after it. */
function splitLocale(pathname: string) {
  const [, first, ...rest] = pathname.split("/");
  if ((routing.locales as readonly string[]).includes(first)) {
    return { locale: first, path: `/${rest.join("/")}` };
  }
  return { locale: null, path: pathname };
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { locale, path } = splitLocale(pathname);
  const isProtected = PROTECTED_ROUTES.some((r) => path.startsWith(r));

  if (locale && isProtected && !request.cookies.get(ACCESS_TOKEN)?.value) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/login`;
    url.searchParams.set("from", path);
    return NextResponse.redirect(url);
  }

  return handleI18nRouting(request);
}

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
