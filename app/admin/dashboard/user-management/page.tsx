
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";

import {
  authenticatedFetch,
  readApiError,
} from "../../lib/admin-auth";

import styles from "./user-management.module.css";

type NewUserRole = "ADMIN" | "STAFF";
type UserRole = "SUPER_ADMIN" | "ADMIN" | "STAFF";

type SessionResponse = {
  user?: { role?: string | null };
  role?: string | null;
};



type ManagedUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  gender: string | null;
  avatar: string | null;
  role: UserRole | null;
  isActive: boolean;
  emailVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type UserListResponse = {
  data: ManagedUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type RoleFilter = "ALL" | UserRole;
type StatusFilter = "ALL" | "active" | "inactive";

type EditForm = {
  name: string;
  phone: string;
  gender: string;
};

async function verifySuperAdmin(): Promise<void> {
  const response = await authenticatedFetch("/auth/session");

  if (!response.ok) {
    throw new Error(
      "Unable to verify your account."
    );
  }

  const data: SessionResponse =
    await response.json();

  const role =
    data.user?.role ?? data.role ?? null;

  if (role !== "SUPER_ADMIN") {
    throw new Error(
      "Only SUPER_ADMIN can manage user accounts."
    );
  }
}

async function authorizedRequest(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  await verifySuperAdmin();

  return authenticatedFetch(path, options);
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

export default function UserManagementPage() {
  const router = useRouter();

  // Authentication
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  // Create Account
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [role, setRole] =
    useState<NewUserRole>("STAFF");

  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  // User Directory
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [roleFilter, setRoleFilter] =
    useState<RoleFilter>("ALL");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Edit User
  const [editingUser, setEditingUser] =
    useState<ManagedUser | null>(null);

  const [editForm, setEditForm] = useState<EditForm>({
    name: "",
    phone: "",
    gender: "",
  });

  const [savingEdit, setSavingEdit] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(
    null
  );

  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  // =========================================
  // AUTHENTICATION
  // =========================================

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      try {
        await verifySuperAdmin();

        if (active) {
          setAuthorized(true);
        }
      } catch {
        if (active) {
          setAuthorized(false);
        }
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    }

    void checkAccess();

    return () => {
      active = false;
    };
  }, []);

  // =========================================
  // SEARCH DEBOUNCE
  // =========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // =========================================
  // LOAD USERS
  // =========================================

  const loadUsers = useCallback(async () => {
    if (!authorized) return;

    const params = new URLSearchParams({
      page: String(page),
      limit: "10",
    });

    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    }

    if (roleFilter !== "ALL") {
      params.set("role", roleFilter);
    }

    if (statusFilter !== "ALL") {
      params.set("status", statusFilter);
    }

    const response = await authorizedRequest(
      `/users?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error(await readApiError(response));
    }

    return (await response.json()) as UserListResponse;
  }, [
    authorized,
    page,
    debouncedSearch,
    roleFilter,
    statusFilter,
  ]);

  useEffect(() => {
    if (!authorized) return;

    let active = true;

    async function fetchUsers() {
      setListLoading(true);
      setListError("");

      try {
        const result = await loadUsers();

        if (!active || !result) return;

        setUsers(result.data);
        setPagination(result.pagination);
      } catch (error) {
        if (!active) return;

        setListError(
          error instanceof Error
            ? error.message
            : "Unable to load users."
        );
      } finally {
        if (active) {
          setListLoading(false);
        }
      }
    }

    void fetchUsers();

    return () => {
      active = false;
    };
  }, [authorized, loadUsers, reloadKey]);

  function refreshDirectory() {
    setReloadKey((previous) => previous + 1);
  }

  // =========================================
  // CREATE USER
  // =========================================

  async function handleCreateUser(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting || !authorized) return;

    setSubmitting(true);
    setMessage("");
    setSuccess(false);

    try {
      const response = await authorizedRequest(
        "/auth/register",
        {
          method: "POST",
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
            role,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      setSuccess(true);

      setMessage(
        `${role} account created successfully. Email verification is required before login.`
      );

      setName("");
      setEmail("");
      setPassword("");
      setRole("STAFF");

      setPage(1);
      refreshDirectory();
    } catch (error) {
      setSuccess(false);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // =========================================
  // EDIT PROFILE
  // =========================================

  function openEdit(user: ManagedUser) {
    if (user.role === "SUPER_ADMIN") return;

    setEditingUser(user);

    setEditForm({
      name: user.name,
      phone: user.phone ?? "",
      gender: user.gender ?? "",
    });

    setActionMessage("");
    setActionError("");
  }

  async function handleSaveEdit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!editingUser || savingEdit) return;

    setSavingEdit(true);
    setActionMessage("");
    setActionError("");

    try {
      const response = await authorizedRequest(
        `/users/${editingUser.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            name: editForm.name.trim(),
            phone: editForm.phone.trim(),
            gender: editForm.gender.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      setEditingUser(null);

      setActionMessage(
        "User information updated successfully."
      );

      refreshDirectory();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update user."
      );
    } finally {
      setSavingEdit(false);
    }
  }

  // =========================================
  // CHANGE ROLE
  // =========================================

  async function handleRoleChange(
    user: ManagedUser,
    nextRole: NewUserRole
  ) {
    if (
      user.role === "SUPER_ADMIN" ||
      user.role === nextRole ||
      busyUserId
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Change ${user.name}'s role to ${nextRole}?`
    );

    if (!confirmed) return;

    setBusyUserId(user.id);
    setActionMessage("");
    setActionError("");

    try {
      const response = await authorizedRequest(
        `/users/${user.id}/role`,
        {
          method: "PATCH",
          body: JSON.stringify({
            role: nextRole,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      setActionMessage(
        `${user.name}'s role changed to ${nextRole}.`
      );

      refreshDirectory();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to change role."
      );
    } finally {
      setBusyUserId(null);
    }
  }

  // =========================================
  // ACTIVATE / DEACTIVATE
  // =========================================

  async function handleStatusChange(
    user: ManagedUser
  ) {
    if (
      user.role === "SUPER_ADMIN" ||
      busyUserId
    ) {
      return;
    }

    const nextStatus = !user.isActive;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} ${
        user.name
      }'s account?`
    );

    if (!confirmed) return;

    setBusyUserId(user.id);
    setActionMessage("");
    setActionError("");

    try {
      const response = await authorizedRequest(
        `/users/${user.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            isActive: nextStatus,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      setActionMessage(
        `Account ${
          nextStatus ? "activated" : "deactivated"
        } successfully.`
      );

      refreshDirectory();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to change account status."
      );
    } finally {
      setBusyUserId(null);
    }
  }

  // =========================================
  // ACCESS STATES
  // =========================================

  if (checking) {
    return (
      <main className={styles.centered}>
        <p>Verifying SUPER_ADMIN access...</p>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className={styles.centered}>
        <section className={styles.denied}>
          <h1>Access Restricted</h1>

          <p>
            Only SUPER_ADMIN can access User Management.
          </p>

          <button
            type="button"
            onClick={() =>
              router.replace("/admin/dashboard")
            }
          >
            Back to Dashboard
          </button>
        </section>
      </main>
    );
  }

  // =========================================
  // PAGE
  // =========================================

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        {/* HEADER */}

        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>
              ADMINISTRATION
            </p>

            <h1>User Management</h1>

            <p className={styles.subtitle}>
              Manage academy administrators and staff
              accounts.
            </p>
          </div>

          <button
            type="button"
            className={styles.backButton}
            onClick={() =>
              router.push("/admin/dashboard")
            }
          >
            ← Dashboard
          </button>
        </header>

        {/* CREATE ACCOUNT SECTION */}

        <div className={styles.content}>
          <section className={styles.formCard}>
            <div className={styles.cardHeader}>
              <span className={styles.cardIcon}>+</span>

              <div>
                <h2>Create New Account</h2>

                <p>
                  Add an ADMIN or STAFF member to SkyHub.
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateUser}>
              <div className={styles.field}>
                <label htmlFor="new-user-name">
                  Full Name
                </label>

                <input
                  id="new-user-name"
                  type="text"
                  placeholder="Enter full name"
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                  minLength={2}
                  required
                  disabled={submitting}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="new-user-email">
                  Email Address
                </label>

                <input
                  id="new-user-email"
                  type="email"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  required
                  disabled={submitting}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="new-user-password">
                  Temporary Password
                </label>

                <input
                  id="new-user-password"
                  type="password"
                  placeholder="Enter temporary password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  minLength={6}
                  autoComplete="new-password"
                  required
                  disabled={submitting}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="new-user-role">
                  Account Role
                </label>

                <select
                  id="new-user-role"
                  value={role}
                  onChange={(e) =>
                    setRole(
                      e.target.value as NewUserRole
                    )
                  }
                  disabled={submitting}
                >
                  <option value="STAFF">
                    STAFF
                  </option>

                  <option value="ADMIN">
                    ADMIN
                  </option>
                </select>
              </div>

              <div className={styles.info}>
                New users must verify their email before
                signing in. SUPER_ADMIN accounts cannot
                be created from this form.
              </div>

              <button
                type="submit"
                className={styles.submitButton}
                disabled={submitting}
              >
                {submitting
                  ? "Creating Account..."
                  : "Create Account"}
              </button>

              {message && (
                <p
                  role="status"
                  className={
                    success
                      ? styles.successMessage
                      : styles.errorMessage
                  }
                >
                  {message}
                </p>
              )}
            </form>
          </section>

          {/* ACCOUNT INFORMATION */}

          <aside className={styles.sideCard}>
            <div className={styles.sideIcon}>
              ◇
            </div>

            <h2>Account Access</h2>

            <p>
              Accounts created here are assigned
              either the ADMIN or STAFF role.
            </p>

            <div className={styles.roleItem}>
              <strong>ADMIN</strong>

              <span>
                Academy operations and authorized
                management functions.
              </span>
            </div>

            <div className={styles.roleItem}>
              <strong>STAFF</strong>

              <span>
                Department-specific access will be
                configured through permissions.
              </span>
            </div>

            <p className={styles.footnote}>
              Existing users appear in the directory
              below. Department Assignment and
              Permission Management will be added in
              future development steps.
            </p>
          </aside>
        </div>

        {/* =========================================
            USER DIRECTORY
        ========================================= */}

        <section className={styles.directorySection}>
          <div className={styles.directoryHeading}>
            <div>
              <p className={styles.eyebrow}>
                ACCOUNT DIRECTORY
              </p>

              <h2>Existing Users</h2>

              <p>
                View and manage registered academy users.
              </p>
            </div>

            <button
              type="button"
              className={styles.refreshButton}
              onClick={refreshDirectory}
              disabled={listLoading}
            >
              ↻ Refresh List
            </button>
          </div>

          {/* SEARCH & FILTER */}

          <div className={styles.directoryToolbar}>
            <div className={styles.searchBox}>
              <label htmlFor="user-search">
                Search Users
              </label>

              <input
                id="user-search"
                type="search"
                placeholder="Search name or email..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className={styles.filterBox}>
              <label htmlFor="role-filter">
                Role
              </label>

              <select
                id="role-filter"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(
                    e.target.value as RoleFilter
                  );
                  setPage(1);
                }}
              >
                <option value="ALL">All Roles</option>
                <option value="SUPER_ADMIN">
                  SUPER_ADMIN
                </option>
                <option value="ADMIN">ADMIN</option>
                <option value="STAFF">STAFF</option>
              </select>
            </div>

            <div className={styles.filterBox}>
              <label htmlFor="status-filter">
                Status
              </label>

              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(
                    e.target.value as StatusFilter
                  );
                  setPage(1);
                }}
              >
                <option value="ALL">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* ACTION FEEDBACK */}

          {actionMessage && (
            <p
              className={styles.successMessage}
              role="status"
            >
              {actionMessage}
            </p>
          )}

          {actionError && (
            <p
              className={styles.errorMessage}
              role="alert"
            >
              {actionError}
            </p>
          )}

          {listError && (
            <div className={styles.listError}>
              <p>{listError}</p>

              <button
                type="button"
                onClick={refreshDirectory}
              >
                Try Again
              </button>
            </div>
          )}

          {/* USER TABLE */}

          <div className={styles.tableCard}>
            <div className={styles.tableTop}>
              <span>
                {listLoading
                  ? "Loading users..."
                  : `${pagination.total} users found`}
              </span>

              <span>
                Page {pagination.page} of{" "}
                {Math.max(1, pagination.totalPages)}
              </span>
            </div>

            <div className={styles.tableScroll}>
              <table className={styles.userTable}>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Email</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {listLoading && users.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className={styles.tableEmpty}
                      >
                        Loading user directory...
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className={styles.tableEmpty}
                      >
                        No users found.
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => {
                      const protectedAccount =
                        user.role === "SUPER_ADMIN";

                      const busy =
                        busyUserId === user.id;

                      return (
                        <tr key={user.id}>
                          <td>
                            <div
                              className={styles.userIdentity}
                            >
                              <span
                                className={
                                  styles.userAvatar
                                }
                              >
                                {getInitials(user.name)}
                              </span>

                              <div>
                                <strong>
                                  {user.name}
                                </strong>

                                <small>
                                  {user.email}
                                </small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span
                              className={`${styles.roleBadge} ${
                                user.role ===
                                "SUPER_ADMIN"
                                  ? styles.superAdminBadge
                                  : ""
                              }`}
                            >
                              {user.role ?? "Unassigned"}
                            </span>
                          </td>

                          <td>
                            <span
                              className={
                                user.isActive
                                  ? styles.activeBadge
                                  : styles.inactiveBadge
                              }
                            >
                              {user.isActive
                                ? "Active"
                                : "Inactive"}
                            </span>
                          </td>

                          <td>
                            <span
                              className={
                                user.emailVerified
                                  ? styles.verifiedText
                                  : styles.pendingText
                              }
                            >
                              {user.emailVerified
                                ? "Verified"
                                : "Pending"}
                            </span>
                          </td>

                          <td>
                            <span
                              className={
                                styles.joinedDate
                              }
                            >
                              {formatDate(
                                user.createdAt
                              )}
                            </span>
                          </td>

                          <td>
                            {protectedAccount ? (
                              <span
                                className={
                                  styles.protectedText
                                }
                              >
                                Protected
                              </span>
                            ) : (
                              <div
                                className={
                                  styles.tableActions
                                }
                              >
                                <button
                                  type="button"
                                  className={
                                    styles.editButton
                                  }
                                  onClick={() =>
                                    openEdit(user)
                                  }
                                  disabled={
                                    busyUserId !== null
                                  }
                                >
                                  Edit
                                </button>

                                <select
                                  aria-label={`Change role for ${user.name}`}
                                  className={
                                    styles.roleSelect
                                  }
                                  value={
                                    user.role === "ADMIN"
                                      ? "ADMIN"
                                      : "STAFF"
                                  }
                                  disabled={
                                    busyUserId !== null
                                  }
                                  onChange={(e) =>
                                    void handleRoleChange(
                                      user,
                                      e.target
                                        .value as NewUserRole
                                    )
                                  }
                                >
                                  <option value="ADMIN">
                                    ADMIN
                                  </option>

                                  <option value="STAFF">
                                    STAFF
                                  </option>
                                </select>

                                <button
                                  type="button"
                                  className={
                                    user.isActive
                                      ? styles.deactivateButton
                                      : styles.activateButton
                                  }
                                  onClick={() =>
                                    void handleStatusChange(
                                      user
                                    )
                                  }
                                  disabled={
                                    busyUserId !== null
                                  }
                                >
                                  {busy
                                    ? "Saving..."
                                    : user.isActive
                                      ? "Deactivate"
                                      : "Activate"}
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}

            <div className={styles.paginationBar}>
              <span>
                {pagination.total > 0
                  ? `Showing ${
                      (pagination.page - 1) *
                        pagination.limit +
                      1
                    }–${Math.min(
                      pagination.page *
                        pagination.limit,
                      pagination.total
                    )} of ${pagination.total}`
                  : "No records"}
              </span>

              <div
                className={styles.paginationButtons}
              >
                <button
                  type="button"
                  disabled={
                    listLoading || page <= 1
                  }
                  onClick={() =>
                    setPage((current) =>
                      Math.max(1, current - 1)
                    )
                  }
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    listLoading ||
                    page >= pagination.totalPages
                  }
                  onClick={() =>
                    setPage((current) =>
                      current + 1
                    )
                  }
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
            EDIT USER PANEL
        ========================================= */}

        {editingUser && (
          <div className={styles.editOverlay}>
            <section
              className={styles.editModal}
              role="dialog"
              aria-modal="true"
              aria-labelledby="edit-user-title"
            >
              <div className={styles.editHeader}>
                <div>
                  <p className={styles.eyebrow}>
                    USER PROFILE
                  </p>

                  <h2 id="edit-user-title">
                    Edit User
                  </h2>

                  <p>{editingUser.email}</p>
                </div>

                <button
                  type="button"
                  className={styles.closeEdit}
                  onClick={() =>
                    setEditingUser(null)
                  }
                  disabled={savingEdit}
                  aria-label="Close editor"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSaveEdit}>
                <div className={styles.field}>
                  <label htmlFor="edit-user-name">
                    Full Name
                  </label>

                  <input
                    id="edit-user-name"
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm((current) => ({
                        ...current,
                        name: e.target.value,
                      }))
                    }
                    minLength={2}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="edit-user-phone">
                    Phone
                  </label>

                  <input
                    id="edit-user-phone"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm((current) => ({
                        ...current,
                        phone: e.target.value,
                      }))
                    }
                    placeholder="Phone number"
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="edit-user-gender">
                    Gender
                  </label>

                  <input
                    id="edit-user-gender"
                    value={editForm.gender}
                    onChange={(e) =>
                      setEditForm((current) => ({
                        ...current,
                        gender: e.target.value,
                      }))
                    }
                    placeholder="Gender"
                  />
                </div>

                {actionError && (
                  <p
                    className={styles.errorMessage}
                    role="alert"
                  >
                    {actionError}
                  </p>
                )}

                <div className={styles.editActions}>
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={() =>
                      setEditingUser(null)
                    }
                    disabled={savingEdit}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className={styles.saveButton}
                    disabled={savingEdit}
                  >
                    {savingEdit
                      ? "Saving..."
                      : "Save Changes"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
