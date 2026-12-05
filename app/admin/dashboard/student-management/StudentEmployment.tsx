
"use client";

import {
  useState,
  useEffect,
  useRef,
  type FormEvent,
} from "react";

import {
  authenticatedFetch as apiRequest,
  readApiError as readError,
} from "../../lib/admin-auth";

import styles from "./student-management.module.css";

// =====================================
// TYPES
// =====================================

type Employment = {
  id: string;
  companyName: string;
  designation: string;
  department: string | null;
  officeLocation?: string | null;
  employmentType: string;
  source: string;
  joiningDate: string;
  leavingDate: string | null;
  status: string;
  monthlySalary: string | null;
  salaryCurrency: string;
  contactPerson?: string | null;
  contactPhone?: string | null;
  leavingReason: string | null;
  notes: string | null;
};

type EmploymentHistory = {
  totalEmployments: number;
  activeEmployments: number;
  endedEmployments: number;
  currentEmployments: Employment[];
  previousEmployments: Employment[];
  history: Employment[];
};

type Props = {
  studentId: string;
  data: EmploymentHistory;
  onRefresh: () => void;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
};

type EmploymentForm = {
  companyName: string;
  designation: string;
  department: string;
  officeLocation: string;
  employmentType: string;
  source: string;
  joiningDate: string;
  monthlySalary: string;
  salaryCurrency: string;
  contactPerson: string;
  contactPhone: string;
  notes: string;
};

type EndEmploymentForm = {
  status: string;
  leavingDate: string;
  leavingReason: string;
};

type Action = {
  type: "create" | "edit" | "end";
  job?: Employment;
};

// =====================================
// OPTIONS
// =====================================

const employmentTypes = [
  "FULL_TIME",
  "PART_TIME",
  "INTERNSHIP",
  "CONTRACT",
  "FREELANCE",
  "OTHER",
];

const employmentSources = [
  "ACADEMY_PLACEMENT",
  "ACADEMY_REFERRAL",
  "SELF_MANAGED",
  "OTHER",
];

const endStatuses = [
  "RESIGNED",
  "TERMINATED",
  "CONTRACT_ENDED",
];

// =====================================
// HELPERS
// =====================================

function today() {
  const parts = new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: "Asia/Dhaka",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }
  ).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((part) => part.type === type)
      ?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}`;
}

function friendly(value?: string | null) {
  if (!value) return "—";

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function formatDate(value?: string | null) {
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

function formatSalary(
  value: string | null,
  currency: string
) {
  if (value == null || value === "") {
    return "Not specified";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "Not specified";
  }

  return `${currency} ${amount.toLocaleString(
    "en-BD",
    {
      maximumFractionDigits: 2,
    }
  )}`;
}

function emptyEmployment(): EmploymentForm {
  return {
    companyName: "",
    designation: "",
    department: "",
    officeLocation: "",
    employmentType: "FULL_TIME",
    source: "SELF_MANAGED",
    joiningDate: today(),
    monthlySalary: "",
    salaryCurrency: "BDT",
    contactPerson: "",
    contactPhone: "",
    notes: "",
  };
}

function emptyEndEmployment(): EndEmploymentForm {
  return {
    status: "RESIGNED",
    leavingDate: today(),
    leavingReason: "",
  };
}

// =====================================
// EMPLOYMENT COMPONENT
// =====================================

export default function StudentEmployment({
  studentId,
  data,
  onRefresh,
  busy,
  onBusyChange,
}: Props) {
  const [action, setAction] =
  useState<Action | null>(null);

const actionFormRef =
  useRef<HTMLElement | null>(null);

useEffect(() => {
  if (!action) return;

  actionFormRef.current?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}, [action]);

  const [form, setForm] =
    useState<EmploymentForm>(
      emptyEmployment
    );

  const [endForm, setEndForm] =
    useState<EndEmploymentForm>(
      emptyEndEmployment
    );

  const [error, setError] =
    useState("");

  const [filter, setFilter] =
    useState<"all" | "current" | "previous">(
      "all"
    );

  // =====================================
  // FORM HELPERS
  // =====================================

  function updateField(
    key: keyof EmploymentForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function updateEndField(
    key: keyof EndEmploymentForm,
    value: string
  ) {
    setEndForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function openCreate() {
    if (busy) return;

    setError("");
    setForm(emptyEmployment());
    setAction({ type: "create" });
  }

  function openEdit(job: Employment) {
    if (busy) return;

    setError("");

    setForm({
      companyName: job.companyName,
      designation: job.designation,
      department: job.department ?? "",
      officeLocation: job.officeLocation ?? "",
      employmentType: job.employmentType,
      source: job.source,
      joiningDate: job.joiningDate,
      monthlySalary:
        job.monthlySalary == null
          ? ""
          : String(job.monthlySalary),
      salaryCurrency:
        job.salaryCurrency || "BDT",
      contactPerson: job.contactPerson ?? "",
      contactPhone: job.contactPhone ?? "",
      notes: job.notes ?? "",
    });

    setAction({
      type: "edit",
      job,
    });
  }

  function openEnd(job: Employment) {
    if (
      busy ||
      job.status !== "WORKING"
    ) {
      return;
    }

    setError("");
    setEndForm(emptyEndEmployment());

    setAction({
      type: "end",
      job,
    });
  }

  function cancelAction() {
    if (busy) return;

    setAction(null);
    setError("");
    setForm(emptyEmployment());
    setEndForm(emptyEndEmployment());
  }

  // =====================================
  // CREATE & UPDATE EMPLOYMENT
  // =====================================

  async function saveEmployment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      !action ||
      action.type === "end" ||
      busy
    ) {
      return;
    }

    if (
      !form.companyName.trim() ||
      !form.designation.trim()
    ) {
      setError(
        "Company name and designation are required."
      );

      return;
    }

    if (
      action.type === "create" &&
      !form.joiningDate
    ) {
      setError("Joining date is required.");
      return;
    }

    const isEdit = action.type === "edit";

    if (isEdit && !action.job) {
      return;
    }

    const salary =
      form.monthlySalary.trim() === ""
        ? null
        : Number(form.monthlySalary);

    if (
      salary !== null &&
      (
        !Number.isFinite(salary) ||
        salary < 0 ||
        salary > 9999999999.99 ||
        !/^\d+(\.\d{1,2})?$/.test(
          form.monthlySalary.trim()
        )
      )
    ) {
      setError(
        "Enter a valid salary with up to two decimal places."
      );

      return;
    }

    const currency = form.salaryCurrency
      .trim()
      .toUpperCase();

    if (!/^[A-Z]{3}$/.test(currency)) {
      setError(
        "Salary currency must be a three-letter code."
      );

      return;
    }

    if (
      !window.confirm(
        isEdit
          ? "Save changes to this employment record?"
          : "Create this employment record?"
      )
    ) {
      return;
    }

    const optionalText = (value: string) =>
      value.trim() ||
      (isEdit ? null : undefined);

    const payload = {
      companyName: form.companyName.trim(),
      designation: form.designation.trim(),

      department: optionalText(form.department),

      officeLocation: optionalText(
        form.officeLocation
      ),

      employmentType: form.employmentType,
      source: form.source,

      ...(!isEdit
        ? { joiningDate: form.joiningDate }
        : {}),

      monthlySalary:
        salary === null && !isEdit
          ? undefined
          : salary,

      salaryCurrency: currency,

      contactPerson: optionalText(
        form.contactPerson
      ),

      contactPhone: optionalText(
        form.contactPhone
      ),

      notes: optionalText(form.notes),
    };

    onBusyChange(true);
    setError("");

    try {
      const path = isEdit
        ? `/student-lifecycle/employments/${action.job!.id}`
        : `/student-lifecycle/students/${studentId}/employments`;

      const response = await apiRequest(
        path,
        {
          method: isEdit ? "PATCH" : "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(
          await readError(response)
        );
      }

      setAction(null);
      setForm(emptyEmployment());

      onRefresh();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save employment record."
      );
    } finally {
      onBusyChange(false);
    }
  }

  // =====================================
  // END EMPLOYMENT
  // =====================================

  async function endEmployment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      !action ||
      action.type !== "end" ||
      !action.job ||
      busy
    ) {
      return;
    }

    if (
      action.job.status !== "WORKING"
    ) {
      setError(
        "This employment is not active."
      );

      return;
    }

    if (!endForm.leavingDate) {
      setError(
        "Leaving date is required."
      );

      return;
    }

    if (
      endForm.leavingDate <
      action.job.joiningDate
    ) {
      setError(
        "Leaving date cannot be before joining date."
      );

      return;
    }

    if (
      !window.confirm(
        `End employment at ${action.job.companyName}? This will close the active employment record.`
      )
    ) {
      return;
    }

    onBusyChange(true);
    setError("");

    try {
      const response = await apiRequest(
        `/student-lifecycle/employments/${action.job.id}/end`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            status: endForm.status,

            leavingDate:
              endForm.leavingDate,

            leavingReason:
              endForm.leavingReason.trim() ||
              undefined,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          await readError(response)
        );
      }

      setAction(null);
      setEndForm(emptyEndEmployment());

      onRefresh();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to end employment."
      );
    } finally {
      onBusyChange(false);
    }
  }

  // =====================================
  // EMPLOYMENT FILTER
  // =====================================

  const records =
    filter === "current"
      ? data.currentEmployments
      : filter === "previous"
        ? data.previousEmployments
        : data.history;

  // =====================================
  // TEXT FORM FIELDS
  // =====================================

  const textFields: {
    key: keyof EmploymentForm;
    label: string;
    required?: boolean;
    maxLength: number;
  }[] = [
    {
      key: "companyName",
      label: "Company Name",
      required: true,
      maxLength: 200,
    },
    {
      key: "designation",
      label: "Designation",
      required: true,
      maxLength: 150,
    },
    {
      key: "department",
      label: "Department",
      maxLength: 150,
    },
    {
      key: "officeLocation",
      label: "Office Location",
      maxLength: 255,
    },
  ];

  // =====================================
  // UI
  // =====================================

  return (
    <section>

      {/* HEADER */}

      <div className={styles.sectionHeader}>
        <div>
          <p className={styles.eyebrow}>
            CAREER TRACKING
          </p>

          <h3>Employment Management</h3>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          disabled={busy || action !== null}
          onClick={openCreate}
        >
          + Add Employment
        </button>
      </div>

      {/* SUMMARY */}

      <div className={styles.lifecycleGrid}>
        {[
          {
            label: "Total Employments",
            value: data.totalEmployments,
          },
          {
            label: "Active Employments",
            value: data.activeEmployments,
          },
          {
            label: "Previous Employments",
            value: data.endedEmployments,
          },
        ].map((item) => (
          <div
            className={styles.lifecycleMetric}
            key={item.label}
          >
            <small>{item.label}</small>

            <strong>{item.value}</strong>
          </div>
        ))}
      </div>

      {/* ERROR */}

      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          {error}
        </p>
      )}

      {/* CREATE & EDIT FORM */}

{action &&
  action.type !== "end" && (
    <article
      ref={actionFormRef}
      className={styles.lifecycleCard}
      style={{ scrollMarginTop: 16 }}
    >
            <h3>
              {action.type === "edit"
                ? "Edit Employment"
                : "Add New Employment"}
            </h3>

            <form onSubmit={saveEmployment}>
              <div className={styles.formGrid}>

                {textFields.map((field) => (
                  <label
                    className={styles.field}
                    key={field.key}
                  >
                    {field.label}
                    {field.required ? " *" : ""}

                    <input
                      value={form[field.key]}
                      required={field.required}
                      maxLength={field.maxLength}
                      disabled={busy}
                      onChange={(event) =>
                        updateField(
                          field.key,
                          event.target.value
                        )
                      }
                    />
                  </label>
                ))}

                {/* EMPLOYMENT TYPE */}

                <label className={styles.field}>
                  Employment Type *

                  <select
                    value={form.employmentType}
                    disabled={busy}
                    onChange={(event) =>
                      updateField(
                        "employmentType",
                        event.target.value
                      )
                    }
                  >
                    {employmentTypes.map((item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {friendly(item)}
                      </option>
                    ))}
                  </select>
                </label>

                {/* SOURCE */}

                <label className={styles.field}>
                  Employment Source *

                  <select
                    value={form.source}
                    disabled={busy}
                    onChange={(event) =>
                      updateField(
                        "source",
                        event.target.value
                      )
                    }
                  >
                    {employmentSources.map((item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {friendly(item)}
                      </option>
                    ))}
                  </select>
                </label>

                {/* JOINING DATE */}

                <label className={styles.field}>
                  Joining Date *

                  <input
                    type="date"
                    required
                    value={form.joiningDate}
                    disabled={
                      busy ||
                      action.type === "edit"
                    }
                    onChange={(event) =>
                      updateField(
                        "joiningDate",
                        event.target.value
                      )
                    }
                  />

                  {action.type === "edit" && (
                    <small>
                      Joining date cannot be changed.
                    </small>
                  )}
                </label>

                {/* MONTHLY SALARY */}

                <label className={styles.field}>
                  Monthly Salary

                  <input
                    type="number"
                    min="0"
                    max="9999999999.99"
                    step="0.01"
                    value={form.monthlySalary}
                    disabled={busy}
                    placeholder="Optional"
                    onChange={(event) =>
                      updateField(
                        "monthlySalary",
                        event.target.value
                      )
                    }
                  />
                </label>

                {/* CURRENCY */}

                <label className={styles.field}>
                  Salary Currency

                  <input
                    required
                    maxLength={3}
                    pattern="[A-Z]{3}"
                    value={form.salaryCurrency}
                    disabled={busy}
                    onChange={(event) =>
                      updateField(
                        "salaryCurrency",
                        event.target.value.toUpperCase()
                      )
                    }
                    placeholder="BDT"
                  />
                </label>

                {/* CONTACT PERSON */}

                <label className={styles.field}>
                  Contact Person

                  <input
                    maxLength={150}
                    value={form.contactPerson}
                    disabled={busy}
                    onChange={(event) =>
                      updateField(
                        "contactPerson",
                        event.target.value
                      )
                    }
                  />
                </label>

                {/* CONTACT PHONE */}

                <label className={styles.field}>
                  Contact Phone

                  <input
                    type="tel"
                    maxLength={30}
                    value={form.contactPhone}
                    disabled={busy}
                    onChange={(event) =>
                      updateField(
                        "contactPhone",
                        event.target.value
                      )
                    }
                  />
                </label>
              </div>

              <div style={{ marginTop: 18 }}>
                <label className={styles.field}>
                  Additional Notes

                  <textarea
                    rows={4}
                    value={form.notes}
                    disabled={busy}
                    onChange={(event) =>
                      updateField(
                        "notes",
                        event.target.value
                      )
                    }
                  />
                </label>
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={busy}
                  onClick={cancelAction}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={busy}
                >
                  {busy
                    ? "Saving..."
                    : action.type === "edit"
                      ? "Save Changes"
                      : "Create Employment"}
                </button>
              </div>
            </form>
          </article>
        )}

      {/* END EMPLOYMENT FORM */}

{action?.type === "end" &&
  action.job && (
    <article
      ref={actionFormRef}
      className={styles.lifecycleCard}
      style={{ scrollMarginTop: 16 }}
    >
            <h3>End Employment</h3>

            <div className={styles.notice}>
              <strong>
                {action.job.companyName}
              </strong>

              <p>
                {action.job.designation}
              </p>

              Joined:{" "}
              {formatDate(action.job.joiningDate)}
            </div>

            <form onSubmit={endEmployment}>
              <div className={styles.formGrid}>

                <label className={styles.field}>
                  Employment End Status *

                  <select
                    value={endForm.status}
                    disabled={busy}
                    onChange={(event) =>
                      updateEndField(
                        "status",
                        event.target.value
                      )
                    }
                  >
                    {endStatuses.map((status) => (
                      <option
                        key={status}
                        value={status}
                      >
                        {friendly(status)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  Leaving Date *

                  <input
                    type="date"
                    required
                    min={action.job.joiningDate}
                    value={endForm.leavingDate}
                    disabled={busy}
                    onChange={(event) =>
                      updateEndField(
                        "leavingDate",
                        event.target.value
                      )
                    }
                  />
                </label>
              </div>

              <div style={{ marginTop: 18 }}>
                <label className={styles.field}>
                  Leaving Reason

                  <textarea
                    rows={4}
                    value={endForm.leavingReason}
                    disabled={busy}
                    onChange={(event) =>
                      updateEndField(
                        "leavingReason",
                        event.target.value
                      )
                    }
                    placeholder="Enter the reason for leaving..."
                  />
                </label>
              </div>

              <p className={styles.notice}>
                The original employment record
                will remain in the student's
                career history.
              </p>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={busy}
                  onClick={cancelAction}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={busy}
                >
                  {busy
                    ? "Processing..."
                    : "Confirm End Employment"}
                </button>
              </div>
            </form>
          </article>
        )}

      {/* HISTORY FILTER */}

      <nav
        className={styles.lifecycleTabs}
        aria-label="Employment history filter"
      >
        {(
          [
            ["all", "All Employments"],
            ["current", "Current"],
            ["previous", "Previous"],
          ] as const
        ).map(([value, label]) => (
          <button
            type="button"
            key={value}
            aria-pressed={filter === value}
            disabled={busy}
            className={
              filter === value
                ? styles.lifecycleSelectedTab
                : ""
            }
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* EMPLOYMENT HISTORY */}

      <h3>Employment History</h3>

      {records.length === 0 && (
        <div className={styles.lifecycleEmpty}>
          No employment records found.
        </div>
      )}

      {records.map((job) => (
        <article
          className={styles.lifecycleCard}
          key={job.id}
        >
          <div className={styles.lifecycleCardHeader}>
            <div>
              <h4>{job.companyName}</h4>

              <small>{job.designation}</small>
            </div>

            <span
              className={
                job.status === "WORKING"
                  ? styles.activeBadge
                  : styles.inactiveBadge
              }
            >
              {friendly(job.status)}
            </span>
          </div>

          <div className={styles.lifecycleDetails}>
            <span>
              Employment Type:{" "}
              {friendly(job.employmentType)}
            </span>

            <span>
              Source: {friendly(job.source)}
            </span>

            <span>
              Joined: {formatDate(job.joiningDate)}
            </span>

            <span>
              Left: {formatDate(job.leavingDate)}
            </span>

            <span>
              Monthly Salary:{" "}
              {formatSalary(
                job.monthlySalary,
                job.salaryCurrency
              )}
            </span>

            {job.department && (
              <span>
                Department: {job.department}
              </span>
            )}

            {job.officeLocation && (
              <span>
                Office: {job.officeLocation}
              </span>
            )}

            {job.contactPerson && (
              <span>
                Contact Person:{" "}
                {job.contactPerson}
              </span>
            )}

            {job.contactPhone && (
              <span>
                Contact Phone:{" "}
                {job.contactPhone}
              </span>
            )}
          </div>

          {job.leavingReason && (
            <p className={styles.muted}>
              Leaving Reason:{" "}
              {job.leavingReason}
            </p>
          )}

          {job.notes && (
            <p className={styles.muted}>
              Notes: {job.notes}
            </p>
          )}

          {/* EMPLOYMENT ACTIONS */}

          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.secondaryButton}
              disabled={
                busy ||
                action !== null
              }
              onClick={() => openEdit(job)}
            >
              Edit Employment
            </button>

            {job.status === "WORKING" && (
              <div className={styles.itemActions}>
                <button
                  type="button"
                  className={styles.dangerButton}
                  disabled={
                    busy ||
                    action !== null
                  }
                  onClick={() => openEnd(job)}
                >
                  End Employment
                </button>
              </div>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
