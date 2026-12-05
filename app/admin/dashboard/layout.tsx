"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  useRouter,
  usePathname,
} from "next/navigation";

import Link from "next/link";

import {
  AdminContext,
  type AdminUser,
} from "./admin-context";

import {
  authenticatedFetch,
  getAccessToken,
  getTokenExpiry,
  refreshAccessToken,
  redirectToLogin,
  logoutAdmin,
  AdminAuthError,
} from "../lib/admin-auth";

import styles from "./dashboard.module.css";

// =====================================
// ALLOWED ROLES
// =====================================

const ALLOWED_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "STAFF",
];

// =====================================
// TYPES
// =====================================

type SessionResponse = {
  user?: {
    id: string;
    name: string;
    email: string;
    role?: string | null;
  };

  role?: string | null;
};

type DashboardIconName =
  | "dashboard"
  | "admissions"
  | "students"
  | "student-profile"
  | "courses"
  | "attendance"
  | "academic"
  | "finance"
  | "administration"
  | "department-management"
  | "menu";

type NavigationItem = {
  id: DashboardIconName;
  label: string;
  href: string;

  category:
    | "workspace"
    | "management"
    | "system";

  roles: readonly string[];
};

// =====================================
// SIDEBAR NAVIGATION
// =====================================

const NAVIGATION: NavigationItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/admin/dashboard",
    category: "workspace",
    roles: ALLOWED_ROLES,
  },
  {
    id: "admissions",
    label: "Admissions",
    href: "/admin/dashboard/admission-management",
    category: "management",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
    {
    id: "students",
    label: "Students",
    href: "/admin/dashboard/student-management",
    category: "management",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    id: "student-profile",
    label: "Student 360° Profile",
    href: "/admin/dashboard/student-profile",
    category: "management",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    id: "courses",
    label: "Courses & Batches",
    href: "/admin/dashboard/course-management",
    category: "management",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    id: "attendance",
    label: "Attendance Management",
    href: "/admin/dashboard/attendance-management",
    category: "management",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    id: "academic",
    label: "Academic",
    href: "/admin/dashboard/academic-management",
    category: "management",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    id: "finance",
    label: "Finance",
    href: "/admin/dashboard/finance-management",
    category: "management",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    id: "administration",
    label: "Administration",
    href: "/admin/dashboard/user-management",
    category: "system",
    roles: ["SUPER_ADMIN"],
  },
  {
    id: "department-management",
    label: "Department & Permissions",
    href: "/admin/dashboard/department-management",
    category: "system",
    roles: ["SUPER_ADMIN"],
  },
];

const GROUPS = [
  {
    id: "workspace",
    title: "WORKSPACE",
  },
  {
    id: "management",
    title: "MANAGEMENT",
  },
  {
    id: "system",
    title: "SYSTEM",
  },
] as const;

// =====================================
// DASHBOARD ICONS
// =====================================

function DashboardIcon({
  name,
  size = 19,
}: {
  name: DashboardIconName;
  size?: number;
}) {
  const paths: Record<
    DashboardIconName,
    ReactNode
  > = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),

    admissions: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4.5V3h6v1.5" />
        <path d="M9 10h6M9 14h6M9 18h4" />
      </>
    ),

    students: (
      <>
        <path d="m2 10 10-5 10 5-10 5Z" />
        <path d="M6 12v5c3.5 2.7 8.5 2.7 12 0v-5" />
        <path d="M22 10v7" />
      </>
    ),

        "student-profile": (
      <>
        <rect
          x="3"
          y="4"
          width="18"
          height="16"
          rx="2"
        />
        <circle
          cx="9"
          cy="10"
          r="2"
        />
        <path d="M5.5 16c0-4 7-4 7 0" />
        <path d="M15 9h3M15 13h3M15 17h2" />
      </>
    ),

    courses: (
      <>
        <path d="M12 7c-3-2-6-2-9-1v14c3-1 6-1 9 1" />
        <path d="M12 7c3-2 6-2 9-1v14c-3-1-6-1-9 1" />
        <path d="M12 7v14" />
      </>
    ),

    attendance: (
      <>
        <rect x="4" y="4" width="16" height="18" rx="2" />
        <path d="M9 4.5V3h6v1.5" />
        <path d="M8 10h3" />
        <path d="M8 15h3" />
        <path d="m13 15 2 2 4-5" />
      </>
    ),

    academic: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4M17 3v4M3 10h18" />
        <path d="m9 15 2 2 4-4" />
      </>
    ),

    finance: (
      <>
        <rect x="3" y="6" width="18" height="15" rx="2" />
        <path d="M3 10h18" />
        <path d="M7 15h4" />
        <path d="M16 3v3" />
      </>
    ),

    administration: (
      <>
        <path d="M12 2 14 4l3-.5 1 3 3 1-1 3 2 2-2 2 1 3-3 1-1 3-3-.5-2 2-2-2-3 .5-1-3-3-1 1-3-2-2 2-2-1-3 3-1 1-3 3 .5 2-2Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),

    "department-management": (
      <>
        <rect x="3" y="3" width="8" height="8" rx="1.5" />
        <rect x="13" y="3" width="8" height="8" rx="1.5" />
        <rect x="3" y="13" width="8" height="8" rx="1.5" />
        <path d="m14 17 2 2 4-4" />
      </>
    ),

    menu: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

// =====================================
// USER INITIALS
// =====================================

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

// =====================================
// SHARED ADMIN DASHBOARD LAYOUT
// =====================================

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] =
    useState<AdminUser | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [logoutError, setLogoutError] =
    useState("");

  const [sessionError, setSessionError] =
    useState("");

  const [sessionRetry, setSessionRetry] =
    useState(0);

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const loggingOutRef = useRef(false);

  // =====================================
  // CENTRAL SESSION VERIFICATION
  // =====================================

  useEffect(() => {
    if (loggingOut) {
      return;
    }

    let active = true;

    let refreshTimer:
      | ReturnType<typeof setTimeout>
      | null = null;

    const controller = new AbortController();

    function clearRefreshTimer() {
      if (refreshTimer) {
        clearTimeout(refreshTimer);
        refreshTimer = null;
      }
    }

    // =====================================
    // INVALID SESSION
    // =====================================

    function handleInvalidSession() {
      clearRefreshTimer();

      if (
        active &&
        !loggingOutRef.current
      ) {
        setUser(null);

        redirectToLogin();
      }
    }

    // =====================================
    // AUTOMATIC TOKEN REFRESH
    // =====================================

    function scheduleRefresh(token: string) {
      clearRefreshTimer();

      const expiry = getTokenExpiry(token);

      if (!expiry || !active) {
        return;
      }

      // Refresh 60 seconds before expiration.

      const delay = Math.max(
        1_000,
        expiry - Date.now() - 60_000
      );

      refreshTimer = setTimeout(() => {
        if (
          !active ||
          loggingOutRef.current
        ) {
          return;
        }

        void verifySession(true);
      }, delay);
    }

    // =====================================
    // RETRY TEMPORARY CONNECTION ERRORS
    // =====================================

    function scheduleRetry() {
      clearRefreshTimer();

      if (
        !active ||
        loggingOutRef.current
      ) {
        return;
      }

      refreshTimer = setTimeout(() => {
        if (
          active &&
          !loggingOutRef.current
        ) {
          void verifySession();
        }
      }, 15_000);
    }

    // =====================================
    // VERIFY SESSION
    // =====================================

    async function verifySession(
      forceRefresh = false
    ) {
      if (
        !active ||
        loggingOutRef.current
      ) {
        return;
      }

      try {
        // Refresh only if the latest token
        // is actually approaching expiration.

        if (forceRefresh) {
          const currentToken =
            getAccessToken();

          const expiry = currentToken
            ? getTokenExpiry(currentToken)
            : null;

          if (
            !currentToken ||
            !expiry ||
            expiry <= Date.now() + 60_000
          ) {
            await refreshAccessToken();
          }
        }

        if (
          !active ||
          loggingOutRef.current
        ) {
          return;
        }

        // Shared authenticated API request.
        // Token refresh and retry are handled
        // by admin-auth.ts.

        const response =
          await authenticatedFetch(
            "/auth/session",
            {
              method: "GET",
              signal: controller.signal,
            }
          );

        if (
          !active ||
          loggingOutRef.current
        ) {
          return;
        }

        if (
          response.status === 401 ||
          response.status === 403
        ) {
          handleInvalidSession();
          return;
        }

        if (!response.ok) {
          throw new AdminAuthError(
            "Unable to verify your session.",
            response.status
          );
        }

        const data: SessionResponse =
          await response.json();

        const role =
          data.user?.role ??
          data.role ??
          null;

        if (
          !data.user ||
          !role ||
          !ALLOWED_ROLES.includes(role)
        ) {
          handleInvalidSession();
          return;
        }

        if (
          !active ||
          loggingOutRef.current
        ) {
          return;
        }

        setUser({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role,
        });

        setSessionError("");

        // Always use the latest stored token.

        const latestToken =
          getAccessToken();

        if (latestToken) {
          scheduleRefresh(latestToken);
        }
      } catch (error) {
        if (
          !active ||
          controller.signal.aborted ||
          loggingOutRef.current
        ) {
          return;
        }

        if (
          error instanceof AdminAuthError &&
          error.status === 401
        ) {
          handleInvalidSession();
          return;
        }

        // Temporary network or server errors
        // should not automatically sign out
        // a valid user.

        setSessionError(
          error instanceof Error
            ? error.message
            : "Unable to verify your session."
        );

        scheduleRetry();
      } finally {
        if (
          active &&
          !loggingOutRef.current
        ) {
          setLoading(false);
        }
      }
    }

    void verifySession();

    return () => {
      active = false;

      controller.abort();

      clearRefreshTimer();
    };
  }, [loggingOut, sessionRetry]);

  // =====================================
  // CLOSE MOBILE SIDEBAR ON NAVIGATION
  // =====================================

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // =====================================
  // ACTIVE NAVIGATION ITEM
  // =====================================

  function isActive(item: NavigationItem) {
    if (item.id === "dashboard") {
      return pathname === item.href;
    }

    return (
      pathname === item.href ||
      pathname.startsWith(`${item.href}/`)
    );
  }

  const currentItem = NAVIGATION.find(
    (item) => isActive(item)
  );

  const currentGroup =
    currentItem?.category === "management"
      ? "Management"
      : currentItem?.category === "system"
        ? "System"
        : "Workspace";

  const currentPage =
    currentItem?.label ?? "Admin Portal";

  // =====================================
  // FRONTEND ROUTE PERMISSION
  // Backend guards remain authoritative.
  // =====================================

  const hasRouteAccess =
    !currentItem ||
    (
      !!user &&
      currentItem.roles.includes(user.role)
    );

  useEffect(() => {
    if (
      user &&
      !hasRouteAccess &&
      !loggingOut
    ) {
      router.replace("/admin/dashboard");
    }
  }, [
    user,
    hasRouteAccess,
    loggingOut,
    router,
  ]);

  // =====================================
  // CENTRAL SECURE LOGOUT
  // =====================================

  async function handleLogout() {
    if (loggingOutRef.current) {
      return;
    }

    loggingOutRef.current = true;

    setLoggingOut(true);

    setLogoutError("");

    try {
      // Shared utility handles:
      // Pending refresh completion
      // Backend session revocation
      // Cookie removal through API
      // Access token cleanup
      // Login page redirection

      await logoutAdmin();

      setUser(null);
    } catch (error) {
      loggingOutRef.current = false;

      setLoggingOut(false);

      setLogoutError(
        error instanceof Error
          ? error.message
          : "Logout failed. Please try again."
      );
    }
  }

  // =====================================
  // SESSION ERROR SCREEN
  // =====================================

  if (!user && sessionError && !loggingOut) {
    return (
      <main className={styles.loadingScreen}>
        <p>Unable to verify admin access.</p>

        <p className={styles.errorMessage}>
          {sessionError}
        </p>

        <button
          type="button"
          className={styles.previewPill}
          onClick={() => {
            setSessionError("");
            setLoading(true);

            setSessionRetry(
              (value) => value + 1
            );
          }}
        >
          Try Again
        </button>
      </main>
    );
  }

  // =====================================
  // LOADING STATE
  // =====================================

  if (
    loading ||
    !user ||
    !hasRouteAccess
  ) {
    return (
      <main className={styles.loadingScreen}>
        <span
          className={styles.loadingSpinner}
          aria-hidden="true"
        />

        <p>
          {loggingOut
            ? "Signing out..."
            : "Verifying admin access..."}
        </p>
      </main>
    );
  }

  // =====================================
  // RENDER ADMIN LAYOUT
  // =====================================

  return (
    <AdminContext.Provider value={user}>
      <div className={styles.shell}>
        {sidebarOpen && (
          <button
            type="button"
            className={styles.backdrop}
            aria-label="Close navigation"
            onClick={() =>
              setSidebarOpen(false)
            }
          />
        )}

        {/* COMMON SIDEBAR */}

        <aside
          className={`${styles.sidebar} ${
            sidebarOpen
              ? styles.sidebarOpen
              : ""
          }`}
          aria-label="Admin navigation"
        >
          {/* SIDEBAR BRAND */}

          <div className={styles.brandBlock}>
            <Link
              href="/admin/dashboard"
              className={styles.brand}
              onClick={() =>
                setSidebarOpen(false)
              }
            >
              <span className={styles.brandMark}>
                <img
                  src="/logos/skyhub_logo.webp"
                  alt="SkyHub Aviation Academy"
                  className={styles.brandLogo}
                />
              </span>

              <span className={styles.brandText}>
                <strong>SkyHub</strong>

                <small>ADMIN PORTAL</small>
              </span>
            </Link>

            <button
              type="button"
              className={styles.sidebarClose}
              onClick={() =>
                setSidebarOpen(false)
              }
              aria-label="Close menu"
            >
              ×
            </button>
          </div>

          {/* SIDEBAR NAVIGATION */}

          <nav className={styles.nav}>
            {GROUPS.map((group) => {
              const items = NAVIGATION.filter(
                (item) =>
                  item.category === group.id &&
                  item.roles.includes(user.role)
              );

              if (items.length === 0) {
                return null;
              }

              return (
                <div
                  className={styles.navGroup}
                  key={group.id}
                >
                  <p
                    className={styles.navHeading}
                  >
                    {group.title}
                  </p>

                  {items.map((item) => {
                    const active =
                      isActive(item);

                    return (
                      <Link
                        href={item.href}
                        key={item.id}
                        className={`${styles.navItem} ${
                          active
                            ? styles.navActive
                            : ""
                        }`}
                        aria-current={
                          active
                            ? "page"
                            : undefined
                        }
                        onClick={() =>
                          setSidebarOpen(false)
                        }
                      >
                        <span
                          className={styles.navIcon}
                        >
                          <DashboardIcon
                            name={item.id}
                            size={19}
                          />
                        </span>

                        <span
                          className={styles.navLabel}
                        >
                          {item.label}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </nav>

          {/* SIDEBAR ACCOUNT */}

          <div className={styles.sidebarBottom}>
            <div className={styles.sidebarIdentity}>
              <span className={styles.avatar}>
                {getInitials(user.name)}
              </span>

              <span className={styles.identityText}>
                <strong>{user.name}</strong>

                <small>
                  {user.role.replace(/_/g, " ")}
                </small>
              </span>
            </div>

            <button
              className={styles.sidebarLogout}
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut
                ? "Signing Out..."
                : "Sign Out"}
            </button>
          </div>
        </aside>

        {/* COMMON MAIN AREA */}

        <div className={styles.mainArea}>
          {/* COMMON HEADER */}

          <header className={styles.header}>
            <div className={styles.headerLeft}>
              <button
                type="button"
                className={styles.menuButton}
                onClick={() =>
                  setSidebarOpen(true)
                }
                aria-label="Open navigation"
                aria-expanded={sidebarOpen}
              >
                <DashboardIcon
                  name="menu"
                  size={21}
                />
              </button>

              <span className={styles.breadcrumb}>
                {currentGroup}

                <span>/</span>

                <strong>{currentPage}</strong>
              </span>
            </div>

            <div className={styles.headerRight}>
              <span className={styles.rolePill}>
                {user.role.replace(/_/g, " ")}
              </span>

              <span
                className={styles.headerAvatar}
                title={user.name}
              >
                {getInitials(user.name)}
              </span>
            </div>
          </header>

          {/* SESSION CONNECTION ERROR */}

          {sessionError && (
            <div style={{ padding: "0 24px" }}>
              <p
                className={styles.errorMessage}
                role="alert"
              >
                {sessionError}
                {" "}Retrying connection...
              </p>
            </div>
          )}

          {/* LOGOUT ERROR */}

          {logoutError && (
            <div style={{ padding: "0 24px" }}>
              <p
                className={styles.errorMessage}
                role="alert"
              >
                {logoutError}
              </p>
            </div>
          )}

          {/* ALL ADMIN MODULES */}

          {children}
        </div>
      </div>
    </AdminContext.Provider>
  );
}