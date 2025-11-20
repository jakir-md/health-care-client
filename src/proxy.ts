import { NextRequest, NextResponse } from "next/server";
import { deleteCookie, getCookie } from "./services/auth/tokenHandler";
import jwt, { JwtPayload } from "jsonwebtoken";
import {
  getDefaultDashboardRoute,
  getRouteOwner,
  isAuthRoute,
  UserRole,
} from "./lib/auth-utils";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const accessToken = (await getCookie("accessToken")) || null;

  let userRole: UserRole | null = null;

  if (accessToken) {
    const verifiedUser: JwtPayload | string = jwt.verify(
      accessToken,
      process.env.JWT_SECRET as string
    );

    if (typeof verifiedUser === "string") {
      await deleteCookie("accessToken");
      await deleteCookie("refreshToken");
      return NextResponse.redirect(new URL("/login", request.url));
    }

    userRole = verifiedUser.role;
  }

  const routeOwner = getRouteOwner(pathname);
  const authRoute = isAuthRoute(pathname);

  if (accessToken && authRoute) {
    return NextResponse.redirect(
      new URL(getDefaultDashboardRoute(userRole as UserRole) as string)
    );
  }

  if (!accessToken) {
    const loginurl = new URL("/login", request.url);
    loginurl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginurl);
  }

  if (
    routeOwner === "ADMIN" ||
    routeOwner === "DOCTOR" ||
    routeOwner === "PATIENT"
  ) {
    if ((userRole as string) !== routeOwner) {
      return NextResponse.redirect(
        new URL(getDefaultDashboardRoute(userRole as UserRole), request.url)
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
