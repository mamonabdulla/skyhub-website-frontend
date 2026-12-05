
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

type BusinessSupport = {
  id: string;
  supportType: string;
  title: string;
  description?: string | null;
  status: string;
  requestedOn: string;
  completedOn: string | null;
  outcome: string | null;
  notes?: string | null;
};

type Business = {
  id: string;
  businessName: string;
  businessType: string;
  source: string;
  status: string;
  startedOn: string | null;
  closedOn: string | null;
  closureReason: string | null;
  officeAddress: string | null;
  businessPhone?: string | null;
  businessEmail?: string | null;
  website?: string | null;
  facebookPage?: string | null;
  tradeLicenseNumber?: string | null;
  civilAviationRegistration?: string | null;
  iataNumber?: string | null;
  notes?: string | null;
  supports: BusinessSupport[];
};

type BusinessHistory = {
  totalBusinesses: number;
  activeBusinesses: number;
  businesses: Business[];
};

type Props = {
  studentId: string;
  data: BusinessHistory;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
  onRefresh: () => void;
};

type ActionType =
  | "createBusiness"
  | "editBusiness"
  | "businessStatus"
  | "createSupport"
  | "editSupport"
  | "supportStatus";

type Action = {
  type: ActionType;
  business?: Business;
  support?: BusinessSupport;
};

type FormValues = Record<string, string>;

type Field = {
  key: string;
  label: string;
  type?: "text" | "date" | "email" | "tel" | "textarea";
  required?: boolean;
  maxLength?: number;
  min?: string;
  max?: string;
  options?: readonly string[];
};

// =====================================
// BUSINESS OPTIONS
// =====================================

const businessTypes = [
  "TRAVEL_AGENCY",
  "AIR_TICKETING",
  "VISA_CONSULTANCY",
  "TOUR_OPERATOR",
  "HAJJ_UMRAH",
  "ONLINE_TRAVEL_BUSINESS",
  "OTHER",
] as const;

const businessSources = [
  "ACADEMY_SUPPORTED",
  "SELF_MANAGED",
  "PARTNERSHIP",
  "OTHER",
] as const;

const supportTypes = [
  "BUSINESS_GUIDANCE",
  "TRADE_LICENSE",
  "CIVIL_AVIATION",
  "IATA_SUPPORT",
  "GDS_SUB_ID",
  "AIR_TICKET_SUPPLY",
  "VISA_PROCESSING",
  "HOTEL_RESERVATION",
  "HAJJ_UMRAH_SUPPORT",
  "SKYBOOKS",
  "SKYTRADE",
  "SKYMULATOR",
  "TECHNICAL_SUPPORT",
  "MARKETING_SUPPORT",
  "OTHER",
] as const;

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

  const labels: Record<string, string> = {
    SKYBOOKS: "SkyBooks",
    SKYTRADE: "SkyTrade",
    SKYMULATOR: "SkyMulator",
    GDS_SUB_ID: "GDS Sub ID",
    IATA_SUPPORT: "IATA Support",
    HAJJ_UMRAH: "Hajj & Umrah",
    HAJJ_UMRAH_SUPPORT: "Hajj & Umrah Support",
  };

  return (
    labels[value] ??
    value
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      )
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

function businessTransitions(
  status: string
): string[] {
  switch (status) {
    case "PLANNING":
      return ["ACTIVE"];

    case "ACTIVE":
      return ["ON_HOLD", "CLOSED"];

    case "ON_HOLD":
      return ["ACTIVE", "CLOSED"];

    default:
      return [];
  }
}

function supportTransitions(
  status: string
): string[] {
  switch (status) {
    case "REQUESTED":
      return [
        "IN_PROGRESS",
        "COMPLETED",
        "CANCELLED",
      ];

    case "IN_PROGRESS":
      return [
        "COMPLETED",
        "CANCELLED",
      ];

    default:
      return [];
  }
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const className =
    ["ACTIVE", "COMPLETED"].includes(status)
      ? styles.activeBadge
      : ["CLOSED", "CANCELLED"].includes(status)
        ? styles.inactiveBadge
        : styles.statusTag;

  return (
    <span className={className}>
      {friendly(status)}
    </span>
  );
}

// =====================================
// DEFAULT FORMS
// =====================================

function createBusinessForm(
  business?: Business
): FormValues {
  return {
    businessName:
      business?.businessName ?? "",

    businessType:
      business?.businessType ?? "TRAVEL_AGENCY",

    source:
      business?.source ?? "SELF_MANAGED",

    status:
      business?.status ?? "PLANNING",

    startedOn:
      business?.startedOn ?? today(),

    officeAddress:
      business?.officeAddress ?? "",

    businessPhone:
      business?.businessPhone ?? "",

    businessEmail:
      business?.businessEmail ?? "",

    website:
      business?.website ?? "",

    facebookPage:
      business?.facebookPage ?? "",

    tradeLicenseNumber:
      business?.tradeLicenseNumber ?? "",

    civilAviationRegistration:
      business?.civilAviationRegistration ?? "",

    iataNumber:
      business?.iataNumber ?? "",

    notes:
      business?.notes ?? "",
  };
}

function createSupportForm(
  support?: BusinessSupport
): FormValues {
  return {
    supportType:
      support?.supportType ?? "BUSINESS_GUIDANCE",

    title:
      support?.title ?? "",

    description:
      support?.description ?? "",

    requestedOn:
      support?.requestedOn ?? today(),

    notes:
      support?.notes ?? "",
  };
}

// =====================================
// MAIN COMPONENT
// =====================================

export default function StudentBusiness({
  studentId,
  data,
  busy,
  onBusyChange,
  onRefresh,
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
  useState<FormValues>({});

  const [error, setError] =
    useState("");

  const [filter, setFilter] =
    useState("ALL");

  // =====================================
  // ACTION HELPERS
  // =====================================

  function beginAction(
    nextAction: Action,
    values: FormValues
  ) {
    if (busy || action) return;

    setError("");
    setForm(values);
    setAction(nextAction);
  }

  function cancelAction() {
    if (busy) return;

    setAction(null);
    setForm({});
    setError("");
  }

  function updateField(
    key: string,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  // =====================================
  // BUSINESS ACTIONS
  // =====================================

  function openCreateBusiness() {
    beginAction(
      { type: "createBusiness" },
      createBusinessForm()
    );
  }

  function openEditBusiness(
    business: Business
  ) {
    if (business.status === "CLOSED") {
      return;
    }

    beginAction(
      {
        type: "editBusiness",
        business,
      },
      createBusinessForm(business)
    );
  }

  function openBusinessStatus(
    business: Business
  ) {
    const transitions =
      businessTransitions(business.status);

    if (!transitions.length) return;

    beginAction(
      {
        type: "businessStatus",
        business,
      },
      {
        status: transitions[0],
        startedOn:
          business.startedOn ?? today(),
        closedOn: today(),
        closureReason: "",
      }
    );
  }

  // =====================================
  // SUPPORT ACTIONS
  // =====================================

  function openCreateSupport(
    business: Business
  ) {
    if (business.status === "CLOSED") {
      return;
    }

    beginAction(
      {
        type: "createSupport",
        business,
      },
      createSupportForm()
    );
  }

  function openEditSupport(
    business: Business,
    support: BusinessSupport
  ) {
    if (
      business.status === "CLOSED" ||
      !supportTransitions(support.status).length
    ) {
      return;
    }

    beginAction(
      {
        type: "editSupport",
        business,
        support,
      },
      createSupportForm(support)
    );
  }

  function openSupportStatus(
    business: Business,
    support: BusinessSupport
  ) {
    if (business.status === "CLOSED") {
      return;
    }

    const transitions =
      supportTransitions(support.status);

    if (!transitions.length) return;

    beginAction(
      {
        type: "supportStatus",
        business,
        support,
      },
      {
        status: transitions[0],
        completedOn: today(),
        outcome: support.outcome ?? "",
      }
    );
  }

  // =====================================
  // FORM FIELD CONFIGURATION
  // =====================================

  function getFields(): Field[] {
    if (!action) return [];

    if (
      action.type === "createBusiness" ||
      action.type === "editBusiness"
    ) {
      const fields: Field[] = [
        {
          key: "businessName",
          label: "Business Name",
          required: true,
          maxLength: 200,
        },
        {
          key: "businessType",
          label: "Business Type",
          options: businessTypes,
          required: true,
        },
        {
          key: "source",
          label: "Business Source",
          options: businessSources,
          required: true,
        },
      ];

      if (action.type === "createBusiness") {
        fields.push({
          key: "status",
          label: "Initial Status",
          options: ["PLANNING", "ACTIVE"],
          required: true,
        });

        if (form.status === "ACTIVE") {
          fields.push({
            key: "startedOn",
            label: "Business Start Date",
            type: "date",
            required: true,
            max: today(),
          });
        }
      }

      fields.push(
        {
          key: "officeAddress",
          label: "Office Address",
          type: "textarea",
        },
        {
          key: "businessPhone",
          label: "Business Phone",
          type: "tel",
          maxLength: 30,
        },
        {
          key: "businessEmail",
          label: "Business Email",
          type: "email",
          maxLength: 180,
        },
        {
          key: "website",
          label: "Website URL",
          maxLength: 500,
        },
        {
          key: "facebookPage",
          label: "Facebook Page URL",
          maxLength: 500,
        },
        {
          key: "tradeLicenseNumber",
          label: "Trade License Number",
          maxLength: 100,
        },
        {
          key: "civilAviationRegistration",
          label: "Civil Aviation Registration",
          maxLength: 100,
        },
        {
          key: "iataNumber",
          label: "IATA Number",
          maxLength: 100,
        },
        {
          key: "notes",
          label: "Additional Notes",
          type: "textarea",
        }
      );

      return fields;
    }

    if (
      action.type === "businessStatus" &&
      action.business
    ) {
      const fields: Field[] = [
        {
          key: "status",
          label: "New Business Status",
          required: true,
          options: businessTransitions(
            action.business.status
          ),
        },
      ];

      if (
        form.status === "ACTIVE" &&
        action.business.status === "PLANNING"
      ) {
        fields.push({
          key: "startedOn",
          label: "Business Start Date",
          type: "date",
          required: true,
          max: today(),
        });
      }

      if (form.status === "CLOSED") {
        fields.push(
          {
            key: "closedOn",
            label: "Business Closure Date",
            type: "date",
            required: true,
            min:
              action.business.startedOn ??
              undefined,
            max: today(),
          },
          {
            key: "closureReason",
            label: "Closure Reason",
            required: true,
            type: "textarea",
          }
        );
      }

      return fields;
    }

    if (
      action.type === "createSupport" ||
      action.type === "editSupport"
    ) {
      const fields: Field[] = [
        {
          key: "supportType",
          label: "Support Category",
          options: supportTypes,
          required: true,
        },
        {
          key: "title",
          label: "Support Title",
          required: true,
          maxLength: 200,
        },
        {
          key: "description",
          label: "Support Description",
          type: "textarea",
        },
      ];

      if (action.type === "createSupport") {
        fields.push({
          key: "requestedOn",
          label: "Request Date",
          type: "date",
          required: true,
          max: today(),
        });
      }

      fields.push({
        key: "notes",
        label: "Additional Notes",
        type: "textarea",
      });

      return fields;
    }

    if (
      action.type === "supportStatus" &&
      action.support
    ) {
      const fields: Field[] = [
        {
          key: "status",
          label: "New Support Status",
          required: true,
          options: supportTransitions(
            action.support.status
          ),
        },
      ];

      if (form.status === "COMPLETED") {
        fields.push({
          key: "completedOn",
          label: "Completion Date",
          type: "date",
          required: true,
          min: action.support.requestedOn,
          max: today(),
        });
      }

      fields.push({
        key: "outcome",
        label:
          form.status === "CANCELLED"
            ? "Cancellation Reason"
            : "Support Outcome / Progress",
        required: [
          "COMPLETED",
          "CANCELLED",
        ].includes(form.status),
        type: "textarea",
      });

      return fields;
    }

    return [];
  }

  // =====================================
  // SUBMIT ACTION
  // =====================================

  async function submitAction(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!action || busy) return;

    const fields = getFields();

    for (const field of fields) {
      const value =
        form[field.key]?.trim() ?? "";

      if (field.required && !value) {
        setError(
          `${field.label} is required.`
        );
        return;
      }

      if (
        field.options &&
        !field.options.includes(value)
      ) {
        setError(
          `Invalid ${field.label.toLowerCase()}.`
        );
        return;
      }

      if (
        field.type === "date" &&
        value
      ) {
        if (
          field.min &&
          value < field.min
        ) {
          setError(
            `${field.label} cannot be before ${field.min}.`
          );
          return;
        }

        if (
          field.max &&
          value > field.max
        ) {
          setError(
            `${field.label} cannot be after ${field.max}.`
          );
          return;
        }
      }
    }

    let path = "";
    let method: "POST" | "PATCH" = "POST";

    let payload: Record<string, unknown> = {};

    const isEdit =
      action.type === "editBusiness" ||
      action.type === "editSupport";

    const optionalText = (key: string) =>
      form[key]?.trim() ||
      (isEdit ? null : undefined);

    // ---------------------------------
    // CREATE / EDIT BUSINESS
    // ---------------------------------

    if (
      action.type === "createBusiness" ||
      action.type === "editBusiness"
    ) {
      if (
        action.type === "editBusiness" &&
        !action.business
      ) {
        return;
      }

      method = isEdit ? "PATCH" : "POST";

      path = isEdit
        ? `/student-lifecycle/businesses/${action.business!.id}`
        : `/student-lifecycle/students/${studentId}/businesses`;

      payload = {
        businessName:
          form.businessName.trim(),

        businessType:
          form.businessType,

        source:
          form.source,

        officeAddress:
          optionalText("officeAddress"),

        businessPhone:
          optionalText("businessPhone"),

        businessEmail:
          optionalText("businessEmail"),

        website:
          optionalText("website"),

        facebookPage:
          optionalText("facebookPage"),

        tradeLicenseNumber:
          optionalText("tradeLicenseNumber"),

        civilAviationRegistration:
          optionalText(
            "civilAviationRegistration"
          ),

        iataNumber:
          optionalText("iataNumber"),

        notes:
          optionalText("notes"),
      };

      if (!isEdit) {
        payload.status = form.status;

        if (form.status === "ACTIVE") {
          payload.startedOn =
            form.startedOn;
        }
      }
    }

    // ---------------------------------
    // BUSINESS STATUS UPDATE
    // ---------------------------------

    if (
      action.type === "businessStatus" &&
      action.business
    ) {
      if (
        !businessTransitions(
          action.business.status
        ).includes(form.status)
      ) {
        setError(
          "Invalid business status transition."
        );
        return;
      }

      method = "PATCH";

      path =
        `/student-lifecycle/businesses/${action.business.id}/status`;

      payload = {
        status: form.status,
      };

      if (
        form.status === "ACTIVE" &&
        action.business.status === "PLANNING"
      ) {
        payload.startedOn =
          form.startedOn;
      }

      if (form.status === "CLOSED") {
        const pendingSupports =
          action.business.supports.some(
            (support) =>
              [
                "REQUESTED",
                "IN_PROGRESS",
              ].includes(support.status)
          );

        if (pendingSupports) {
          setError(
            "Complete or cancel all pending business support requests before closing this business."
          );
          return;
        }

        if (
          form.closureReason.trim().length < 3
        ) {
          setError(
            "Closure reason must contain at least 3 characters."
          );
          return;
        }

        payload.closedOn =
          form.closedOn;

        payload.closureReason =
          form.closureReason.trim();
      }
    }

    // ---------------------------------
    // CREATE / EDIT SUPPORT
    // ---------------------------------

    if (
      (
        action.type === "createSupport" ||
        action.type === "editSupport"
      ) &&
      action.business
    ) {
      if (
        action.type === "editSupport" &&
        !action.support
      ) {
        return;
      }

      method = isEdit ? "PATCH" : "POST";

      path = isEdit
        ? `/student-lifecycle/business-supports/${action.support!.id}`
        : `/student-lifecycle/businesses/${action.business.id}/supports`;

      payload = {
        supportType:
          form.supportType,

        title:
          form.title.trim(),

        description:
          optionalText("description"),

        notes:
          optionalText("notes"),
      };

      if (!isEdit) {
        payload.requestedOn =
          form.requestedOn;
      }
    }

    // ---------------------------------
    // SUPPORT STATUS UPDATE
    // ---------------------------------

    if (
      action.type === "supportStatus" &&
      action.support &&
      action.business
    ) {
      if (
        !supportTransitions(
          action.support.status
        ).includes(form.status)
      ) {
        setError(
          "Invalid support status transition."
        );
        return;
      }

      if (
        ["COMPLETED", "CANCELLED"].includes(
          form.status
        ) &&
        form.outcome.trim().length < 3
      ) {
        setError(
          "Outcome or cancellation reason must contain at least 3 characters."
        );
        return;
      }

      method = "PATCH";

      path =
        `/student-lifecycle/business-supports/${action.support.id}/status`;

      payload = {
        status: form.status,
      };

      if (form.outcome.trim()) {
        payload.outcome =
          form.outcome.trim();
      }

      if (form.status === "COMPLETED") {
        payload.completedOn =
          form.completedOn;
      }
    }

    if (!path) {
      setError(
        "Unable to determine the requested action."
      );
      return;
    }

    // ---------------------------------
    // CONFIRMATION
    // ---------------------------------

    const permanentAction =
      (
        action.type === "businessStatus" &&
        form.status === "CLOSED"
      ) ||
      (
        action.type === "supportStatus" &&
        ["COMPLETED", "CANCELLED"].includes(
          form.status
        )
      );

    const confirmed = window.confirm(
      permanentAction
        ? "Confirm this final status change? The record will remain in history and cannot be reopened."
        : "Confirm and save this information?"
    );

    if (!confirmed) return;

    // ---------------------------------
    // API REQUEST
    // ---------------------------------

    onBusyChange(true);
    setError("");

    try {
      const response = await apiRequest(
        path,
        {
          method,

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
      setForm({});

      onRefresh();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save business information."
      );
    } finally {
      onBusyChange(false);
    }
  }

  // =====================================
  // SUMMARY & FILTERS
  // =====================================

  const allSupports =
    data.businesses.flatMap(
      (business) => business.supports
    );

  const pendingSupports =
    allSupports.filter(
      (support) =>
        ["REQUESTED", "IN_PROGRESS"].includes(
          support.status
        )
    ).length;

  const completedSupports =
    allSupports.filter(
      (support) =>
        support.status === "COMPLETED"
    ).length;

  const metrics = [
    {
      label: "Total Businesses",
      value: data.totalBusinesses,
    },
    {
      label: "Active Businesses",
      value: data.activeBusinesses,
    },
    {
      label: "Planning",
      value: data.businesses.filter(
        (business) =>
          business.status === "PLANNING"
      ).length,
    },
    {
      label: "Total Support Records",
      value: allSupports.length,
    },
    {
      label: "Pending Supports",
      value: pendingSupports,
    },
    {
      label: "Completed Supports",
      value: completedSupports,
    },
  ];

  const filteredBusinesses =
    filter === "ALL"
      ? data.businesses
      : data.businesses.filter(
          (business) =>
            business.status === filter
        );

  const actionTitles: Record<
    ActionType,
    string
  > = {
    createBusiness: "Add New Business",
    editBusiness: "Edit Business Information",
    businessStatus: "Update Business Status",
    createSupport: "Add Business Support",
    editSupport: "Edit Business Support",
    supportStatus: "Update Support Status",
  };

  // =====================================
  // COMPONENT UI
  // =====================================

  return (
    <section>

      {/* HEADER */}

      <div className={styles.sectionHeader}>
        <div>
          <p className={styles.eyebrow}>
            BUSINESS DEVELOPMENT
          </p>

          <h3>Business & Support Management</h3>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          disabled={busy || action !== null}
          onClick={openCreateBusiness}
        >
          + Add Business
        </button>
      </div>

      {/* SUMMARY */}

      <div className={styles.lifecycleGrid}>
        {metrics.map((item) => (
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

      {/* ACTION FORM */}

{action && (
  <article
    ref={actionFormRef}
    className={styles.lifecycleCard}
    style={{ scrollMarginTop: 16 }}
  >
          <h3>
            {actionTitles[action.type]}
          </h3>

          {action.business && (
            <p className={styles.notice}>
              Business:{" "}
              {action.business.businessName}

              {action.support && (
                <>
                  {" • Support: "}
                  {action.support.title}
                </>
              )}
            </p>
          )}

          {action.type === "businessStatus" &&
            form.status === "CLOSED" && (
              <p className={styles.error}>
                Business closure is permanent.
                All pending support requests
                must be completed or cancelled
                before closure.
              </p>
            )}

          {action.type === "supportStatus" &&
            ["COMPLETED", "CANCELLED"].includes(
              form.status
            ) && (
              <p className={styles.notice}>
                This support record will be
                finalized and retained in
                business support history.
              </p>
            )}

          <form onSubmit={submitAction}>
            <div className={styles.formGrid}>
              {getFields().map((field) => (
                <label
                  className={styles.field}
                  key={field.key}
                >
                  {field.label}

                  {field.required ? " *" : ""}

                  {field.options ? (
                    <select
                      value={form[field.key] ?? ""}
                      required={field.required}
                      disabled={busy}
                      onChange={(event) =>
                        updateField(
                          field.key,
                          event.target.value
                        )
                      }
                    >
                      {field.options.map((option) => (
                        <option
                          key={option}
                          value={option}
                        >
                          {friendly(option)}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea
                      rows={4}
                      value={form[field.key] ?? ""}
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
                  ) : (
                    <input
                      type={field.type ?? "text"}
                      value={form[field.key] ?? ""}
                      required={field.required}
                      maxLength={field.maxLength}
                      min={field.min}
                      max={field.max}
                      disabled={busy}
                      onChange={(event) =>
                        updateField(
                          field.key,
                          event.target.value
                        )
                      }
                    />
                  )}
                </label>
              ))}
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
                  : "Confirm & Save"}
              </button>
            </div>
          </form>
        </article>
      )}

      {/* BUSINESS FILTER */}

      <nav
        className={styles.lifecycleTabs}
        aria-label="Business status filter"
      >
        {[
          "ALL",
          "PLANNING",
          "ACTIVE",
          "ON_HOLD",
          "CLOSED",
        ].map((item) => (
          <button
            type="button"
            key={item}
            disabled={busy}
            aria-pressed={filter === item}
            className={
              filter === item
                ? styles.lifecycleSelectedTab
                : ""
            }
            onClick={() => setFilter(item)}
          >
            {item === "ALL"
              ? "All Businesses"
              : friendly(item)}
          </button>
        ))}
      </nav>

      {/* BUSINESS RECORDS */}

      <h3>Business History</h3>

      {filteredBusinesses.length === 0 && (
        <div className={styles.lifecycleEmpty}>
          No business records found.
        </div>
      )}

      {filteredBusinesses.map((business) => (
        <article
          className={styles.lifecycleCard}
          key={business.id}
        >
          <div className={styles.lifecycleCardHeader}>
            <div>
              <h4>{business.businessName}</h4>

              <small>
                {friendly(business.businessType)}
              </small>
            </div>

            <StatusBadge
              status={business.status}
            />
          </div>

          {/* BUSINESS INFORMATION */}

          <div className={styles.lifecycleDetails}>
            <span>
              Source: {friendly(business.source)}
            </span>

            <span>
              Started:{" "}
              {formatDate(business.startedOn)}
            </span>

            {business.closedOn && (
              <span>
                Closed:{" "}
                {formatDate(business.closedOn)}
              </span>
            )}

            {[
              [
                "Office Address",
                business.officeAddress,
              ],
              [
                "Phone",
                business.businessPhone,
              ],
              [
                "Email",
                business.businessEmail,
              ],
              [
                "Website",
                business.website,
              ],
              [
                "Facebook",
                business.facebookPage,
              ],
              [
                "Trade License",
                business.tradeLicenseNumber,
              ],
              [
                "Civil Aviation",
                business.civilAviationRegistration,
              ],
              [
                "IATA Number",
                business.iataNumber,
              ],
            ].map(([label, value]) =>
              value ? (
                <span key={label}>
                  {label}: {value}
                </span>
              ) : null
            )}
          </div>

          {business.notes && (
            <p className={styles.muted}>
              Notes: {business.notes}
            </p>
          )}

          {business.closureReason && (
            <p className={styles.muted}>
              Closure Reason:{" "}
              {business.closureReason}
            </p>
          )}

          {/* BUSINESS ACTIONS */}

          {business.status !== "CLOSED" && (
            <div className={styles.formActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                disabled={busy || action !== null}
                onClick={() =>
                  openEditBusiness(business)
                }
              >
                Edit Business
              </button>

              {businessTransitions(
                business.status
              ).length > 0 && (
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={busy || action !== null}
                  onClick={() =>
                    openBusinessStatus(business)
                  }
                >
                  Update Status
                </button>
              )}
            </div>
          )}

          {/* SUPPORT HEADER */}

          <div
            className={styles.sectionHeader}
            style={{ marginTop: 25 }}
          >
            <div>
              <h3>Business Support</h3>

              <p className={styles.muted}>
                {business.supports.length} Support Records
              </p>
            </div>

            {business.status !== "CLOSED" && (
              <button
                type="button"
                className={styles.primaryButton}
                disabled={busy || action !== null}
                onClick={() =>
                  openCreateSupport(business)
                }
              >
                + Add Support
              </button>
            )}
          </div>

          {/* SUPPORT RECORDS */}

          {business.supports.length === 0 && (
            <div className={styles.lifecycleEmpty}>
              No business support records.
            </div>
          )}

          {business.supports.map((support) => (
            <div
              className={styles.lifecycleSubcard}
              key={support.id}
            >
              <div className={styles.lifecycleCardHeader}>
                <div>
                  <strong>{support.title}</strong>

                  <small>
                    {friendly(support.supportType)}
                  </small>
                </div>

                <StatusBadge
                  status={support.status}
                />
              </div>

              <div className={styles.lifecycleDetails}>
                <span>
                  Requested:{" "}
                  {formatDate(support.requestedOn)}
                </span>

                <span>
                  Completed:{" "}
                  {formatDate(support.completedOn)}
                </span>
              </div>

              {support.description && (
                <p className={styles.muted}>
                  Description:{" "}
                  {support.description}
                </p>
              )}

              {support.outcome && (
                <p className={styles.muted}>
                  {support.status === "CANCELLED"
                    ? "Cancellation Reason: "
                    : "Outcome: "}
                  {support.outcome}
                </p>
              )}

              {support.notes && (
                <p className={styles.muted}>
                  Notes: {support.notes}
                </p>
              )}

              {/* SUPPORT ACTIONS */}

              {business.status !== "CLOSED" &&
                supportTransitions(
                  support.status
                ).length > 0 && (
                  <div className={styles.formActions}>
                    <button
                      type="button"
                      className={styles.secondaryButton}
                      disabled={
                        busy || action !== null
                      }
                      onClick={() =>
                        openEditSupport(
                          business,
                          support
                        )
                      }
                    >
                      Edit Support
                    </button>

                    <button
                      type="button"
                      className={styles.primaryButton}
                      disabled={
                        busy || action !== null
                      }
                      onClick={() =>
                        openSupportStatus(
                          business,
                          support
                        )
                      }
                    >
                      Update Support Status
                    </button>
                  </div>
                )}
            </div>
          ))}
        </article>
      ))}
    </section>
  );
}
