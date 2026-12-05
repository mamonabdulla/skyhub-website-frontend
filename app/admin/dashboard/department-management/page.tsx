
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
  readApiError as getErrorMessage,
} from "../../lib/admin-auth";

import styles from "./department-management.module.css";

type Tab = "departments" | "users" | "roles";

type Permission = {
  id: string;
  name: string;
  description: string | null;
  group?: {
    id: string;
    name: string;
  };
};

type Department = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  permissions: Permission[];
};

type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role: string | null;
  isActive: boolean;
};

type UserListResponse = {
  data: ManagedUser[];
  pagination: {
    page: number;
    totalPages: number;
  };
};

type UserAccess = {
  user: {
    id: string;
    name: string;
    email: string;
    role: string | null;
  };
  department: {
    id: string;
    name: string;
    isActive: boolean;
  } | null;
  rolePermissions: string[];
  departmentPermissions: string[];
  individualPermissions: string[];
  effectivePermissions: string[];
};

type RoleAccess = {
  id: string;
  name: string;
  description: string | null;
  permissions: {
    id: string;
    name: string;
  }[];
};

type SessionResponse = {
  user?: {
    role?: string | null;
  };
  role?: string | null;
};


async function verifySuperAdmin(): Promise<void> {
  const response = await authenticatedFetch("/auth/session");

  if (!response.ok) {
    throw new Error("Unable to verify session.");
  }

  const session: SessionResponse =
    await response.json();

  const role =
    session.user?.role ??
    session.role ??
    null;

  if (role !== "SUPER_ADMIN") {
    throw new Error(
      "Only SUPER_ADMIN can manage permissions."
    );
  }
}

async function apiRequest(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  await verifySuperAdmin();

  return authenticatedFetch(path, options);
}

async function readJson<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await apiRequest(path, options);

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response)
    );
  }

  return response.json() as Promise<T>;
}

function PermissionChecklist({
  permissions,
  selected,
  onChange,
  disabled = false,
}: {
  permissions: Permission[];
  selected: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
}) {
  if (permissions.length === 0) {
    return (
      <p className={styles.muted}>
        No permissions created yet.
      </p>
    );
  }

  const groups = new Map<string, Permission[]>();

  for (const permission of permissions) {
    const groupName =
      permission.group?.name ?? "Other Permissions";

    const current = groups.get(groupName) ?? [];

    current.push(permission);

    groups.set(groupName, current);
  }

  function toggle(id: string, checked: boolean) {
    if (disabled) return;

    if (checked) {
      onChange([...new Set([...selected, id])]);
    } else {
      onChange(
        selected.filter((value) => value !== id)
      );
    }
  }

  return (
    <div className={styles.permissionGroups}>
      {[...groups.entries()].map(
        ([groupName, groupPermissions]) => (
          <section
            className={styles.permissionGroup}
            key={groupName}
          >
            <h3>{groupName}</h3>

            <div className={styles.permissionList}>
              {groupPermissions.map((permission) => (
                <label
                  key={permission.id}
                  className={styles.permissionItem}
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(
                      permission.id
                    )}
                    disabled={disabled}
                    onChange={(event) =>
                      toggle(
                        permission.id,
                        event.target.checked
                      )
                    }
                  />

                  <span>
                    <strong>
                      {permission.name}
                    </strong>

                    {permission.description && (
                      <small>
                        {permission.description}
                      </small>
                    )}
                  </span>
                </label>
              ))}
            </div>
          </section>
        )
      )}
    </div>
  );
}

export default function DepartmentManagementPage() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] =
    useState(false);

  const [tab, setTab] =
    useState<Tab>("departments");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [departments, setDepartments] =
    useState<Department[]>([]);

  const [permissions, setPermissions] =
    useState<Permission[]>([]);

  const [roles, setRoles] =
    useState<RoleAccess[]>([]);

  const [users, setUsers] =
    useState<ManagedUser[]>([]);

  // DEPARTMENT FORM
  const [departmentName, setDepartmentName] =
    useState("");

  const [
    departmentDescription,
    setDepartmentDescription,
  ] = useState("");

  const [
    selectedDepartmentId,
    setSelectedDepartmentId,
  ] = useState("");

  const [departmentEditName, setDepartmentEditName] =
    useState("");

  const [
    departmentEditDescription,
    setDepartmentEditDescription,
  ] = useState("");

  const [
    selectedDepartmentPermissions,
    setSelectedDepartmentPermissions,
  ] = useState<string[]>([]);

  // USER ACCESS
  const [selectedUserId, setSelectedUserId] =
    useState("");

  const [userAccess, setUserAccess] =
    useState<UserAccess | null>(null);

  const [userDepartmentId, setUserDepartmentId] =
    useState("");

  const [
    selectedUserPermissions,
    setSelectedUserPermissions,
  ] = useState<string[]>([]);

  // ROLE ACCESS
  const [selectedRole, setSelectedRole] =
    useState<"ADMIN" | "STAFF">("STAFF");

  const [
    selectedRolePermissions,
    setSelectedRolePermissions,
  ] = useState<string[]>([]);

  const notify = (
    successMessage = "",
    errorMessage = ""
  ) => {
    setSuccess(successMessage);
    setError(errorMessage);
  };

  const loadCatalog = useCallback(async () => {
    const [
      departmentData,
      permissionData,
      roleData,
    ] = await Promise.all([
      readJson<Department[]>(
        "/access-management/departments"
      ),
      readJson<Permission[]>(
        "/access-management/permissions"
      ),
      readJson<RoleAccess[]>(
        "/access-management/roles"
      ),
    ]);

    setDepartments(departmentData);
    setPermissions(permissionData);
    setRoles(roleData);

    return {
      departments: departmentData,
      permissions: permissionData,
      roles: roleData,
    };
  }, []);

  const loadUsers = useCallback(async () => {
    const all: ManagedUser[] = [];
    let currentPage = 1;
    let totalPages = 1;

    do {
      const result = await readJson<UserListResponse>(
        `/users?page=${currentPage}&limit=100`
      );

      all.push(...result.data);

      totalPages = result.pagination.totalPages;
      currentPage += 1;
    } while (currentPage <= totalPages);

    setUsers(
      all.filter(
        (user) =>
          user.role === "ADMIN" ||
          user.role === "STAFF"
      )
    );
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([
        loadCatalog(),
        loadUsers(),
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load management data."
      );
    } finally {
      setLoading(false);
    }
  }, [loadCatalog, loadUsers]);

  useEffect(() => {
    let active = true;

    async function initialize() {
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

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (authorized) {
      void reload();
    }
  }, [authorized, reload]);

  const selectedDepartment =
    departments.find(
      (item) => item.id === selectedDepartmentId
    ) ?? null;

  useEffect(() => {
    if (!selectedDepartment) {
      setDepartmentEditName("");
      setDepartmentEditDescription("");
      setSelectedDepartmentPermissions([]);
      return;
    }

    setDepartmentEditName(
      selectedDepartment.name
    );

    setDepartmentEditDescription(
      selectedDepartment.description ?? ""
    );

    setSelectedDepartmentPermissions(
      selectedDepartment.permissions.map(
        (permission) => permission.id
      )
    );
  }, [selectedDepartment]);

  useEffect(() => {
    const role = roles.find(
      (item) => item.name === selectedRole
    );

    setSelectedRolePermissions(
      role?.permissions.map(
        (permission) => permission.id
      ) ?? []
    );
  }, [roles, selectedRole]);

  const loadUserAccess = useCallback(
    async (userId: string) => {
      const access = await readJson<UserAccess>(
        `/access-management/users/${userId}`
      );

      setUserAccess(access);

      setUserDepartmentId(
        access.department?.id ?? ""
      );

      const permissionIds = permissions
        .filter((permission) =>
          access.individualPermissions.includes(
            permission.name
          )
        )
        .map((permission) => permission.id);

      setSelectedUserPermissions(permissionIds);
    },
    [permissions]
  );

  useEffect(() => {
    if (!authorized || !selectedUserId) {
      setUserAccess(null);
      return;
    }

    let active = true;

    async function load() {
      try {
        const access = await readJson<UserAccess>(
          `/access-management/users/${selectedUserId}`
        );

        if (!active) return;

        setUserAccess(access);
        setUserDepartmentId(
          access.department?.id ?? ""
        );

        setSelectedUserPermissions(
          permissions
            .filter((permission) =>
              access.individualPermissions.includes(
                permission.name
              )
            )
            .map((permission) => permission.id)
        );
      } catch (err) {
        if (!active) return;

        setUserAccess(null);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load user access."
        );
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [authorized, selectedUserId, permissions]);

  async function performAction(
    action: () => Promise<unknown>,
    message: string,
    afterSave?: () => Promise<unknown>
  ) {
    if (saving) return;

    setSaving(true);
    notify();

    try {
      await action();

      if (afterSave) {
        await afterSave();
      }

      setSuccess(message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Operation failed."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateDepartment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    await performAction(
      () =>
        readJson(
          "/access-management/departments",
          {
            method: "POST",
            body: JSON.stringify({
              name: departmentName.trim(),
              description:
                departmentDescription.trim(),
            }),
          }
        ),
      "Department created successfully.",
      async () => {
        setDepartmentName("");
        setDepartmentDescription("");
        await loadCatalog();
      }
    );
  }

  async function handleUpdateDepartment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selectedDepartment) return;

    await performAction(
      () =>
        readJson(
          `/access-management/departments/${selectedDepartment.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              name: departmentEditName.trim(),
              description:
                departmentEditDescription.trim(),
            }),
          }
        ),
      "Department updated successfully.",
      loadCatalog
    );
  }

  async function handleDepartmentStatus() {
    if (!selectedDepartment) return;

    const nextStatus =
      !selectedDepartment.isActive;

    if (
      !window.confirm(
        `${nextStatus ? "Activate" : "Deactivate"} ${
          selectedDepartment.name
        }?`
      )
    ) {
      return;
    }

    await performAction(
      () =>
        readJson(
          `/access-management/departments/${selectedDepartment.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              isActive: nextStatus,
            }),
          }
        ),
      `Department ${
        nextStatus ? "activated" : "deactivated"
      } successfully.`,
      loadCatalog
    );
  }

  async function handleDepartmentPermissions() {
    if (!selectedDepartment) return;

    await performAction(
      () =>
        readJson(
          `/access-management/departments/${selectedDepartment.id}/permissions`,
          {
            method: "PUT",
            body: JSON.stringify({
              permissionIds:
                selectedDepartmentPermissions,
            }),
          }
        ),
      "Department permissions saved successfully.",
      async () => {
        await loadCatalog();

        if (selectedUserId) {
          await loadUserAccess(selectedUserId);
        }
      }
    );
  }

  async function handleUserDepartment() {
    if (!selectedUserId) return;

    await performAction(
      () =>
        readJson(
          `/access-management/users/${selectedUserId}/department`,
          {
            method: "PUT",
            body: JSON.stringify({
              departmentId:
                userDepartmentId || null,
            }),
          }
        ),
      "User department updated successfully.",
      async () => {
        await loadUserAccess(selectedUserId);
      }
    );
  }

  async function handleUserPermissions() {
    if (!selectedUserId) return;

    await performAction(
      () =>
        readJson(
          `/access-management/users/${selectedUserId}/permissions`,
          {
            method: "PUT",
            body: JSON.stringify({
              permissionIds:
                selectedUserPermissions,
            }),
          }
        ),
      "Individual permissions saved successfully.",
      async () => {
        await loadUserAccess(selectedUserId);
      }
    );
  }

  async function handleRolePermissions() {
    if (
      !window.confirm(
        `Update default permissions for ALL ${selectedRole} accounts?`
      )
    ) {
      return;
    }

    await performAction(
      () =>
        readJson(
          `/access-management/roles/${selectedRole}/permissions`,
          {
            method: "PUT",
            body: JSON.stringify({
              permissionIds:
                selectedRolePermissions,
            }),
          }
        ),
      `${selectedRole} role permissions updated.`,
      async () => {
        await loadCatalog();

        if (selectedUserId) {
          await loadUserAccess(selectedUserId);
        }
      }
    );
  }

  if (checking) {
    return (
      <main className={styles.centered}>
        Verifying SUPER_ADMIN access...
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className={styles.centered}>
        <div className={styles.restricted}>
          <h1>Access Restricted</h1>

          <p>
            Only SUPER_ADMIN can access
            Department & Permission Management.
          </p>

          <button
            onClick={() =>
              router.replace("/admin/dashboard")
            }
          >
            Back to Dashboard
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>
              ADMINISTRATION
            </p>

            <h1>
              Department & Permissions
            </h1>

            <p className={styles.subtitle}>
              Organize departments, assign staff
              access, and manage permissions.
            </p>
          </div>

          <div className={styles.headerActions}>
            <button
              className={styles.secondaryButton}
              type="button"
              onClick={() =>
                router.push(
                  "/admin/dashboard/user-management"
                )
              }
            >
              User Management
            </button>

            <button
              className={styles.secondaryButton}
              type="button"
              onClick={() =>
                router.push("/admin/dashboard")
              }
            >
              ← Dashboard
            </button>
          </div>
        </header>

        <section className={styles.overview}>
          <div className={styles.statCard}>
            <span>Departments</span>
            <strong>{departments.length}</strong>
            <small>
              {departments.filter(
                (department) => department.isActive
              ).length}{" "}
              active
            </small>
          </div>

          <div className={styles.statCard}>
            <span>Permissions</span>
            <strong>{permissions.length}</strong>
            <small>Available in catalog</small>
          </div>

          <div className={styles.statCard}>
            <span>Manageable Users</span>
            <strong>{users.length}</strong>
            <small>ADMIN & STAFF</small>
          </div>
        </section>

        <nav
          className={styles.tabs}
          aria-label="Management sections"
        >
          {(
            [
              ["departments", "Departments"],
              ["users", "Staff Access"],
              ["roles", "Role Permissions"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={
                tab === key
                  ? styles.activeTab
                  : styles.tab
              }
              onClick={() => {
                setTab(key);
                notify();
              }}
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            className={styles.refreshButton}
            onClick={() => void reload()}
            disabled={loading || saving}
          >
            {loading ? "Loading..." : "↻ Refresh"}
          </button>
        </nav>

        {error && (
          <div
            className={styles.errorMessage}
            role="alert"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            className={styles.successMessage}
            role="status"
          >
            {success}
          </div>
        )}

        {tab === "departments" && (
          <div className={styles.layout}>
            <div className={styles.column}>
              <section className={styles.card}>
                <div className={styles.cardHeader}>
                  <span className={styles.cardIcon}>
                    +
                  </span>

                  <div>
                    <h2>Create Department</h2>
                    <p>
                      Add a new academy department.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleCreateDepartment}
                >
                  <div className={styles.field}>
                    <label htmlFor="department-name">
                      Department Name
                    </label>

                    <input
                      id="department-name"
                      value={departmentName}
                      onChange={(event) =>
                        setDepartmentName(
                          event.target.value
                        )
                      }
                      placeholder="e.g. Academic"
                      minLength={2}
                      maxLength={100}
                      disabled={saving}
                      required
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="department-desc">
                      Description
                    </label>

                    <textarea
                      id="department-desc"
                      value={departmentDescription}
                      onChange={(event) =>
                        setDepartmentDescription(
                          event.target.value
                        )
                      }
                      maxLength={255}
                      placeholder="Department responsibilities"
                      disabled={saving}
                    />
                  </div>

                  <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={saving}
                  >
                    Create Department
                  </button>
                </form>
              </section>

              <section className={styles.card}>
                <div className={styles.sectionHeading}>
                  <div>
                    <h2>Department Directory</h2>
                    <p>
                      Select a department to manage it.
                    </p>
                  </div>
                </div>

                {departments.length === 0 ? (
                  <p className={styles.emptyState}>
                    No departments found.
                  </p>
                ) : (
                  <div className={styles.departmentList}>
                    {departments.map((department) => (
                      <button
                        key={department.id}
                        type="button"
                        className={`${
                          styles.departmentRow
                        } ${
                          selectedDepartmentId ===
                          department.id
                            ? styles.selectedRow
                            : ""
                        }`}
                        onClick={() =>
                          setSelectedDepartmentId(
                            department.id
                          )
                        }
                      >
                        <span>
                          <strong>
                            {department.name}
                          </strong>
                          <small>
                            {department.permissions.length}{" "}
                            permissions
                          </small>
                        </span>

                        <span
                          className={
                            department.isActive
                              ? styles.activeBadge
                              : styles.inactiveBadge
                          }
                        >
                          {department.isActive
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <div className={styles.column}>
              {selectedDepartment ? (
                <>
                  <section className={styles.card}>
                    <div className={styles.sectionHeading}>
                      <div>
                        <p className={styles.eyebrow}>
                          DEPARTMENT SETTINGS
                        </p>
                        <h2>
                          Edit Department
                        </h2>
                      </div>
                    </div>

                    <form
                      onSubmit={
                        handleUpdateDepartment
                      }
                    >
                      <div className={styles.field}>
                        <label htmlFor="edit-dept-name">
                          Department Name
                        </label>

                        <input
                          id="edit-dept-name"
                          value={departmentEditName}
                          onChange={(event) =>
                            setDepartmentEditName(
                              event.target.value
                            )
                          }
                          minLength={2}
                          maxLength={100}
                          required
                          disabled={saving}
                        />
                      </div>

                      <div className={styles.field}>
                        <label htmlFor="edit-dept-desc">
                          Description
                        </label>

                        <textarea
                          id="edit-dept-desc"
                          value={
                            departmentEditDescription
                          }
                          onChange={(event) =>
                            setDepartmentEditDescription(
                              event.target.value
                            )
                          }
                          maxLength={255}
                          disabled={saving}
                        />
                      </div>

                      <div className={styles.buttonRow}>
                        <button
                          type="submit"
                          className={
                            styles.primaryButton
                          }
                          disabled={saving}
                        >
                          Save Changes
                        </button>

                        <button
                          type="button"
                          className={
                            selectedDepartment.isActive
                              ? styles.dangerButton
                              : styles.secondaryButton
                          }
                          disabled={saving}
                          onClick={() =>
                            void handleDepartmentStatus()
                          }
                        >
                          {selectedDepartment.isActive
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                      </div>
                    </form>
                  </section>

                  <section className={styles.card}>
                    <div className={styles.sectionHeading}>
                      <div>
                        <p className={styles.eyebrow}>
                          ACCESS CONTROL
                        </p>

                        <h2>
                          Department Permissions
                        </h2>

                        <p>
                          Choose which permissions
                          this department grants.
                        </p>
                      </div>
                    </div>

                    <PermissionChecklist
                      permissions={permissions}
                      selected={
                        selectedDepartmentPermissions
                      }
                      onChange={
                        setSelectedDepartmentPermissions
                      }
                      disabled={saving}
                    />

                    <button
                      type="button"
                      className={styles.primaryButton}
                      disabled={saving}
                      onClick={() =>
                        void handleDepartmentPermissions()
                      }
                    >
                      Save Department Permissions
                    </button>
                  </section>
                </>
              ) : (
                <section className={styles.card}>
                  <div className={styles.emptyState}>
                    Select a department from the
                    directory to edit its settings
                    and permissions.
                  </div>
                </section>
              )}
            </div>
          </div>
        )}

        {tab === "users" && (
          <div className={styles.layout}>
            <section className={styles.card}>
              <div className={styles.sectionHeading}>
                <div>
                  <p className={styles.eyebrow}>
                    USER ASSIGNMENT
                  </p>

                  <h2>Select ADMIN / STAFF</h2>

                  <p>
                    SUPER_ADMIN accounts are protected
                    from access modifications.
                  </p>
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="access-user">
                  Choose User
                </label>

                <select
                  id="access-user"
                  value={selectedUserId}
                  onChange={(event) => {
                    setSelectedUserId(
                      event.target.value
                    );
                    notify();
                  }}
                >
                  <option value="">
                    Select a user
                  </option>

                  {users.map((user) => (
                    <option
                      key={user.id}
                      value={user.id}
                    >
                      {user.name} — {user.email} (
                      {user.role})
                    </option>
                  ))}
                </select>
              </div>

              {userAccess && (
                <>
                  <div className={styles.userSummary}>
                    <strong>
                      {userAccess.user.name}
                    </strong>

                    <span>
                      {userAccess.user.email}
                    </span>

                    <span className={styles.roleBadge}>
                      {userAccess.user.role}
                    </span>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="user-department">
                      Assigned Department
                    </label>

                    <select
                      id="user-department"
                      value={userDepartmentId}
                      disabled={saving}
                      onChange={(event) =>
                        setUserDepartmentId(
                          event.target.value
                        )
                      }
                    >
                      <option value="">
                        No Department
                      </option>

                      {departments.map((department) => (
                        <option
                          key={department.id}
                          value={department.id}
                          disabled={
                            !department.isActive &&
                            department.id !==
                              userAccess.department?.id
                          }
                        >
                          {department.name}
                          {!department.isActive
                            ? " (Inactive)"
                            : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    className={styles.primaryButton}
                    disabled={saving}
                    onClick={() =>
                      void handleUserDepartment()
                    }
                  >
                    Save Department Assignment
                  </button>
                </>
              )}
            </section>

            <div className={styles.column}>
              <section className={styles.card}>
                <div className={styles.sectionHeading}>
                  <div>
                    <p className={styles.eyebrow}>
                      INDIVIDUAL ACCESS
                    </p>

                    <h2>
                      Additional User Permissions
                    </h2>

                    <p>
                      These permissions are granted
                      directly to the selected user.
                    </p>
                  </div>
                </div>

                {userAccess ? (
                  <>
                    <PermissionChecklist
                      permissions={permissions}
                      selected={
                        selectedUserPermissions
                      }
                      onChange={
                        setSelectedUserPermissions
                      }
                      disabled={saving}
                    />

                    <button
                      type="button"
                      className={styles.primaryButton}
                      disabled={saving}
                      onClick={() =>
                        void handleUserPermissions()
                      }
                    >
                      Save Individual Permissions
                    </button>
                  </>
                ) : (
                  <p className={styles.emptyState}>
                    Select a user to manage their
                    permissions.
                  </p>
                )}
              </section>

              {userAccess && (
                <section className={styles.card}>
                  <div className={styles.sectionHeading}>
                    <div>
                      <h2>Effective Permissions</h2>
                      <p>
                        Current combined access
                        from Role, Department and User.
                      </p>
                    </div>
                  </div>

                  {userAccess.effectivePermissions.length >
                  0 ? (
                    <div className={styles.chips}>
                      {userAccess.effectivePermissions.map(
                        (name) => (
                          <span
                            className={styles.chip}
                            key={name}
                          >
                            {name}
                          </span>
                        )
                      )}
                    </div>
                  ) : (
                    <p className={styles.muted}>
                      No permissions assigned.
                    </p>
                  )}
                </section>
              )}
            </div>
          </div>
        )}

        {tab === "roles" && (
          <div className={styles.layout}>
            <section className={styles.card}>
              <div className={styles.sectionHeading}>
                <div>
                  <p className={styles.eyebrow}>
                    ROLE CONFIGURATION
                  </p>

                  <h2>Default Role Permissions</h2>

                  <p>
                    Role permissions apply to every
                    account with that role.
                  </p>
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="role-select">
                  Select Role
                </label>

                <select
                  id="role-select"
                  value={selectedRole}
                  onChange={(event) => {
                    setSelectedRole(
                      event.target.value as
                        | "ADMIN"
                        | "STAFF"
                    );
                    notify();
                  }}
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
                Changes to {selectedRole} permissions
                affect all users with this role.
                Department and Individual Permissions
                are managed separately.
              </div>
            </section>

            <section className={styles.card}>
              <div className={styles.sectionHeading}>
                <div>
                  <p className={styles.eyebrow}>
                    GLOBAL ROLE ACCESS
                  </p>

                  <h2>
                    {selectedRole} Permissions
                  </h2>

                  <p>
                    Select default permissions for
                    this role.
                  </p>
                </div>
              </div>

              <PermissionChecklist
                permissions={permissions}
                selected={selectedRolePermissions}
                onChange={
                  setSelectedRolePermissions
                }
                disabled={saving}
              />

              <button
                type="button"
                className={styles.primaryButton}
                disabled={saving}
                onClick={() =>
                  void handleRolePermissions()
                }
              >
                Save Role Permissions
              </button>
            </section>
          </div>
        )}

        <footer className={styles.footer}>
          © 2026 SkyHub Aviation Academy ·
          Department & Permission Management
        </footer>
      </div>
    </main>
  );
}
