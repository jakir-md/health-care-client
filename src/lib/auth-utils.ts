export type UserRole = "admin" | "doctor" | "patient";

export const authRoutes = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

export type RouteConfig = {
  exact: string[];
  pattern: RegExp[];
};

export const commonProtectedRoutes: RouteConfig = {
  exact: ["/settings", "/my-profile", "/change-password"],
  pattern: [],
};

export const adminProtectedRoutes: RouteConfig = {
  pattern: [/^\/admin(\/|$)/],
  exact: [],
};

export const patientProtectedRoutes: RouteConfig = {
  pattern: [/^\/dashboard(\/|$)/],
  exact: [],
};

export const doctorProtectedRoutes: RouteConfig = {
  pattern: [/^\/doctor(\/|$)/],
  exact: [],
};

export const isAuthRoute = (route: string) => authRoutes.includes(route);

export const isRouteMatches = (pathname: string, routes: RouteConfig) => {
  if (routes.exact.includes(pathname)) return true;
  return routes.pattern.some((route) => route.test(pathname));
};

export const getRouteOwner = (
  pathname: string
): "ADMIN" | "DOCTOR" | "PATIENT" | "COMMON" | null => {
  if (isRouteMatches(pathname, adminProtectedRoutes)) {
    return "ADMIN";
  }
  if (isRouteMatches(pathname, doctorProtectedRoutes)) {
    return "DOCTOR";
  }
  if (isRouteMatches(pathname, patientProtectedRoutes)) {
    return "PATIENT";
  }
  if (isRouteMatches(pathname, commonProtectedRoutes)) {
    return "COMMON";
  }
  return null; //open public route
};

export const getDefaultDashboardRoute = (role: UserRole): string => {
  switch (role) {
    case "admin":
      return "/admin/dashboard";
    case "doctor":
      return "/doctor/dashboard";
    case "patient":
      return "/dashboard";
    default:
      return "/";
  }
};

export const isValidRedirectRoute = (
  pathname: string,
  userRole: string
): boolean => {
  const routeOwner = getRouteOwner(pathname);
  if (routeOwner === userRole || routeOwner === null || routeOwner === "COMMON")
    return true;
  return false;
};