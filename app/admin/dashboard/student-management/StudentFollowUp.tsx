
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

type FollowUp = {
  id: string;
  title: string;
  followUpType: string;
  channel: string | null;
  priority: string;
  status: string;
  scheduledOn: string;
  contactedAt?: string | null;
  completedAt: string | null;
  outcome: string | null;
  notes: string | null;
  nextFollowUpOn: string | null;
  cancellationReason: string | null;
  isOverdue: boolean;
  isDueToday: boolean;
};

type FollowUpHistory = {
  totalFollowUps: number;
  pendingFollowUps: number;
  completedFollowUps: number;
  cancelledFollowUps: number;
  overdueFollowUps: number;
  todayFollowUps: number;
  upcomingFollowUps: number;
  history: FollowUp[];
};

type Props = {
  studentId: string;
  data: FollowUpHistory;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
  onRefresh: () => void;
};

type ActionType =
  | "create"
  | "edit"
  | "complete"
  | "cancel";

type Action = {
  type: ActionType;
  followUp?: FollowUp;
};

type Filter =
  | "ALL"
  | "PENDING"
  | "TODAY"
  | "OVERDUE"
  | "UPCOMING"
  | "COMPLETED"
  | "CANCELLED";

type FollowUpForm = {
  title: string;
  followUpType: string;
  channel: string;
  priority: string;
  scheduledOn: string;
  notes: string;
};

type CompleteForm = {
  outcome: string;
  channel: string;
  notes: string;
  nextFollowUpOn: string;
  createNextFollowUp: boolean;
};

// =====================================
// OPTIONS
// =====================================

const followUpTypes = [
  "GENERAL",
  "TRAINING",
  "COURSE_COMPLETION",
  "FINAL_EXAMINATION",
  "CERTIFICATE",
  "JOB_PLACEMENT",
  "EMPLOYMENT",
  "BUSINESS",
  "BUSINESS_SUPPORT",
  "ALUMNI",
  "OTHER",
];

const channels = [
  "PHONE_CALL",
  "WHATSAPP",
  "EMAIL",
  "IN_PERSON",
  "MESSENGER",
  "SMS",
  "OTHER",
];

const priorities = [
  "LOW",
  "NORMAL",
  "HIGH",
  "URGENT",
];

const outcomes = [
  "CONTACTED",
  "NO_RESPONSE",
  "CALLBACK_REQUESTED",
  "RESOLVED",
  "SUPPORT_REQUIRED",
  "OTHER",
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
    parts.find(
      (part) => part.type === type
    )?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}`;
}

function friendly(value?: string | null) {
  if (!value) return "—";

  const labels: Record<string, string> = {
    WHATSAPP: "WhatsApp",
    SMS: "SMS",
    PHONE_CALL: "Phone Call",
    IN_PERSON: "In Person",
    CALLBACK_REQUESTED: "Callback Requested",
    NO_RESPONSE: "No Response",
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

function formatDateTime(value?: string | null) {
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
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function emptyFollowUp(): FollowUpForm {
  return {
    title: "",
    followUpType: "GENERAL",
    channel: "PHONE_CALL",
    priority: "NORMAL",
    scheduledOn: today(),
    notes: "",
  };
}

function emptyCompleteForm(): CompleteForm {
  return {
    outcome: "CONTACTED",
    channel: "",
    notes: "",
    nextFollowUpOn: "",
    createNextFollowUp: false,
  };
}

// =====================================
// STATUS COMPONENT
// =====================================

function StatusBadge({
  followUp,
}: {
  followUp: FollowUp;
}) {
  let label = friendly(followUp.status);

  let className = styles.statusTag;

  if (followUp.status === "COMPLETED") {
    className = styles.activeBadge;
  } else if (
    followUp.status === "CANCELLED"
  ) {
    className = styles.inactiveBadge;
  } else if (
    followUp.status === "PENDING" &&
    followUp.isOverdue
  ) {
    className = styles.inactiveBadge;
    label = "Overdue";
  } else if (
    followUp.status === "PENDING" &&
    followUp.isDueToday
  ) {
    label = "Due Today";
  }

  return (
    <span className={className}>
      {label}
    </span>
  );
}

function PriorityBadge({
  priority,
}: {
  priority: string;
}) {
  return (
    <span
      className={
        priority === "URGENT" ||
        priority === "HIGH"
          ? styles.inactiveBadge
          : styles.statusTag
      }
    >
      {friendly(priority)} Priority
    </span>
  );
}

// =====================================
// MAIN COMPONENT
// =====================================

export default function StudentFollowUp({
  studentId,
  data,
  busy,
  onBusyChange,
  onRefresh,
}: Props) {
    const [action, setAction] =
  useState<Action | null>(null);
  const actionFormRef = useRef<HTMLElement | null>(null);

useEffect(() => {
  if (!action) return;

  actionFormRef.current?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}, [action]);

  const [form, setForm] =
    useState<FollowUpForm>(
      emptyFollowUp
    );

  const [completeForm, setCompleteForm] =
    useState<CompleteForm>(
      emptyCompleteForm
    );

  const [
    cancellationReason,
    setCancellationReason,
  ] = useState("");

  const [error, setError] =
    useState("");

  const [filter, setFilter] =
    useState<Filter>("ALL");

  const [
    priorityFilter,
    setPriorityFilter,
  ] = useState("ALL");

  const [search, setSearch] =
    useState("");

  // =====================================
  // FORM HELPERS
  // =====================================

  function updateField(
    key: keyof FollowUpForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function updateCompleteField<
    K extends keyof CompleteForm
  >(
    key: K,
    value: CompleteForm[K]
  ) {
    setCompleteForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  // =====================================
  // OPEN ACTIONS
  // =====================================

  function openCreate() {
    if (busy || action) return;

    setError("");
    setForm(emptyFollowUp());

    setAction({
      type: "create",
    });
  }

  function openEdit(
    followUp: FollowUp
  ) {
    if (
      busy ||
      action ||
      followUp.status !== "PENDING"
    ) {
      return;
    }

    setError("");

    setForm({
      title: followUp.title,

      followUpType:
        followUp.followUpType,

      channel:
        followUp.channel ?? "",

      priority:
        followUp.priority,

      scheduledOn:
        followUp.scheduledOn,

      notes:
        followUp.notes ?? "",
    });

    setAction({
      type: "edit",
      followUp,
    });
  }

  function openComplete(
    followUp: FollowUp
  ) {
    if (
      busy ||
      action ||
      followUp.status !== "PENDING"
    ) {
      return;
    }

    setError("");

    setCompleteForm({
      outcome: "CONTACTED",

      channel:
        followUp.channel ?? "",

      notes:
        followUp.notes ?? "",

      nextFollowUpOn: "",

      createNextFollowUp: false,
    });

    setAction({
      type: "complete",
      followUp,
    });
  }

  function openCancel(
    followUp: FollowUp
  ) {
    if (
      busy ||
      action ||
      followUp.status !== "PENDING"
    ) {
      return;
    }

    setError("");
    setCancellationReason("");

    setAction({
      type: "cancel",
      followUp,
    });
  }

  function closeAction() {
    if (busy) return;

    setAction(null);
    setForm(emptyFollowUp());

    setCompleteForm(
      emptyCompleteForm()
    );

    setCancellationReason("");
    setError("");
  }

  // =====================================
  // COMMON API ACTION
  // =====================================

  async function saveAction(
    path: string,
    method: "POST" | "PATCH",
    payload: Record<string, unknown>
  ) {
    if (busy) return;

    onBusyChange(true);
    setError("");

    try {
      const response = await apiRequest(
        path,
        {
          method,

          headers: {
            "Content-Type":
              "application/json",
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
      setForm(emptyFollowUp());

      setCompleteForm(
        emptyCompleteForm()
      );

      setCancellationReason("");

      onRefresh();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save follow-up information."
      );
    } finally {
      onBusyChange(false);
    }
  }

  // =====================================
  // CREATE / EDIT FOLLOW-UP
  // =====================================

  async function saveFollowUp(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      !action ||
      busy ||
      !["create", "edit"].includes(
        action.type
      )
    ) {
      return;
    }

    if (!form.title.trim()) {
      setError(
        "Follow-up title is required."
      );

      return;
    }

    if (!form.scheduledOn) {
      setError(
        "Follow-up date is required."
      );

      return;
    }

    if (
      !followUpTypes.includes(
        form.followUpType
      ) ||
      !priorities.includes(
        form.priority
      ) ||
      (
        form.channel &&
        !channels.includes(form.channel)
      )
    ) {
      setError(
        "Invalid follow-up information."
      );
      return;
    }

    const isEdit =
      action.type === "edit";

    if (
      isEdit &&
      (
        !action.followUp ||
        action.followUp.status !==
          "PENDING"
      )
    ) {
      return;
    }

    const confirmed = window.confirm(
      isEdit
        ? "Save changes to this follow-up?"
        : "Schedule this student follow-up?"
    );

    if (!confirmed) return;

    const payload = {
      title: form.title.trim(),

      followUpType:
        form.followUpType,

      channel:
        form.channel ||
        (isEdit ? null : undefined),

      priority:
        form.priority,

      scheduledOn:
        form.scheduledOn,

      notes:
        form.notes.trim() ||
        (isEdit ? null : undefined),
    };

    const path = isEdit
      ? `/student-lifecycle/follow-ups/${action.followUp!.id}`
      : `/student-lifecycle/students/${studentId}/follow-ups`;

    await saveAction(
      path,
      isEdit ? "PATCH" : "POST",
      payload
    );
  }

  // =====================================
  // COMPLETE FOLLOW-UP
  // =====================================

  async function completeFollowUp(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      !action ||
      action.type !== "complete" ||
      !action.followUp ||
      action.followUp.status !==
        "PENDING" ||
      busy
    ) {
      return;
    }

    if (
      !outcomes.includes(
        completeForm.outcome
      )
    ) {
      setError(
        "A valid outcome is required."
      );

      return;
    }

    if (
      completeForm.channel &&
      !channels.includes(
        completeForm.channel
      )
    ) {
      setError(
        "Invalid communication channel."
      );
      return;
    }

    if (
      completeForm.createNextFollowUp &&
      !completeForm.nextFollowUpOn
    ) {
      setError(
        "Next follow-up date is required."
      );

      return;
    }

    if (
      completeForm.createNextFollowUp &&
      completeForm.nextFollowUpOn <
        today()
    ) {
      setError(
        "Next follow-up date cannot be in the past."
      );

      return;
    }

    const confirmed = window.confirm(
      completeForm.createNextFollowUp
        ? "Complete this follow-up and schedule the next follow-up?"
        : "Complete this follow-up? Completed records cannot be reopened."
    );

    if (!confirmed) return;

    const payload = {
      outcome:
        completeForm.outcome,

      channel:
        completeForm.channel ||
        undefined,

      notes:
        completeForm.notes.trim() ||
        undefined,

      createNextFollowUp:
        completeForm.createNextFollowUp,

      nextFollowUpOn:
        completeForm.createNextFollowUp
          ? completeForm.nextFollowUpOn
          : undefined,
    };

    await saveAction(
      `/student-lifecycle/follow-ups/${action.followUp.id}/complete`,
      "PATCH",
      payload
    );
  }

  // =====================================
  // CANCEL FOLLOW-UP
  // =====================================

  async function cancelFollowUp(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      !action ||
      action.type !== "cancel" ||
      !action.followUp ||
      action.followUp.status !==
        "PENDING" ||
      busy
    ) {
      return;
    }

    if (
      cancellationReason.trim().length < 3
    ) {
      setError(
        "Cancellation reason must contain at least 3 characters."
      );

      return;
    }

    const confirmed = window.confirm(
      "Cancel this follow-up permanently? The original record will remain in history."
    );

    if (!confirmed) return;

    await saveAction(
      `/student-lifecycle/follow-ups/${action.followUp.id}/cancel`,
      "PATCH",
      {
        reason:
          cancellationReason.trim(),
      }
    );
  }

  // =====================================
  // SUMMARY
  // =====================================

  const metrics = [
    {
      label: "Total Follow-ups",
      value: data.totalFollowUps,
    },
    {
      label: "Pending",
      value: data.pendingFollowUps,
    },
    {
      label: "Due Today",
      value: data.todayFollowUps,
    },
    {
      label: "Overdue",
      value: data.overdueFollowUps,
    },
    {
      label: "Upcoming",
      value: data.upcomingFollowUps,
    },
    {
      label: "Completed",
      value: data.completedFollowUps,
    },
    {
      label: "Cancelled",
      value: data.cancelledFollowUps,
    },
  ];

  const filters: {
    value: Filter;
    label: string;
  }[] = [
    {
      value: "ALL",
      label: "All",
    },
    {
      value: "PENDING",
      label: "Pending",
    },
    {
      value: "TODAY",
      label: "Today",
    },
    {
      value: "OVERDUE",
      label: "Overdue",
    },
    {
      value: "UPCOMING",
      label: "Upcoming",
    },
    {
      value: "COMPLETED",
      label: "Completed",
    },
    {
      value: "CANCELLED",
      label: "Cancelled",
    },
  ];

  // =====================================
  // FILTER RECORDS
  // =====================================

  const filteredRecords =
    data.history.filter((followUp) => {
      let matchesStatus = true;

      switch (filter) {
        case "PENDING":
          matchesStatus =
            followUp.status === "PENDING";
          break;

        case "TODAY":
          matchesStatus =
            followUp.status === "PENDING" &&
            followUp.isDueToday;
          break;

        case "OVERDUE":
          matchesStatus =
            followUp.status === "PENDING" &&
            followUp.isOverdue;
          break;

        case "UPCOMING":
          matchesStatus =
            followUp.status === "PENDING" &&
            followUp.scheduledOn > today();
          break;

        case "COMPLETED":
          matchesStatus =
            followUp.status === "COMPLETED";
          break;

        case "CANCELLED":
          matchesStatus =
            followUp.status === "CANCELLED";
          break;
      }

      const matchesPriority =
        priorityFilter === "ALL" ||
        followUp.priority === priorityFilter;

      const query =
        search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        [
          followUp.title,
          friendly(
            followUp.followUpType
          ),
          friendly(
            followUp.channel
          ),
          followUp.notes ?? "",
        ].some((value) =>
          value.toLowerCase().includes(query)
        );

      return (
        matchesStatus &&
        matchesPriority &&
        matchesSearch
      );
    });

  // =====================================
  // UI
  // =====================================

  return (
    <section>

      {/* HEADER */}

      <div className={styles.sectionHeader}>
        <div>
          <p className={styles.eyebrow}>
            STUDENT RELATIONSHIP MANAGEMENT
          </p>

          <h3>Follow-up Management</h3>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          disabled={busy || action !== null}
          onClick={openCreate}
        >
          + Add Follow-up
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

            <strong
              style={
                item.label === "Overdue" &&
                item.value > 0
                  ? { color: "#a33843" }
                  : undefined
              }
            >
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      {/* OVERDUE NOTICE */}

      {data.overdueFollowUps > 0 && (
        <p className={styles.error}>
          {data.overdueFollowUps} overdue
          follow-up(s) require attention.
        </p>
      )}

      {/* API / VALIDATION ERROR */}

      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          {error}
        </p>
      )}

      {/* CREATE / EDIT FORM */}

      {action &&
        (
          action.type === "create" ||
          action.type === "edit"
        ) && (
          <article
  ref={actionFormRef}
  className={styles.lifecycleCard}
  style={{ scrollMarginTop: 16 }}
>
            <h3>
              {action.type === "edit"
                ? "Edit / Reschedule Follow-up"
                : "Schedule New Follow-up"}
            </h3>

            <form onSubmit={saveFollowUp}>
              <div className={styles.formGrid}>

                {/* TITLE */}

                <label className={styles.field}>
                  Follow-up Title *

                  <input
                    required
                    maxLength={200}
                    disabled={busy}
                    value={form.title}
                    placeholder="e.g. Employment Status Follow-up"
                    onChange={(event) =>
                      updateField(
                        "title",
                        event.target.value
                      )
                    }
                  />
                </label>

                {/* TYPE */}

                <label className={styles.field}>
                  Follow-up Type *

                  <select
                    required
                    disabled={busy}
                    value={form.followUpType}
                    onChange={(event) =>
                      updateField(
                        "followUpType",
                        event.target.value
                      )
                    }
                  >
                    {followUpTypes.map(
                      (type) => (
                        <option
                          key={type}
                          value={type}
                        >
                          {friendly(type)}
                        </option>
                      )
                    )}
                  </select>
                </label>

                {/* CHANNEL */}

                <label className={styles.field}>
                  Communication Channel

                  <select
                    disabled={busy}
                    value={form.channel}
                    onChange={(event) =>
                      updateField(
                        "channel",
                        event.target.value
                      )
                    }
                  >
                    <option value="">
                      Not Specified
                    </option>

                    {channels.map(
                      (channel) => (
                        <option
                          key={channel}
                          value={channel}
                        >
                          {friendly(channel)}
                        </option>
                      )
                    )}
                  </select>
                </label>

                {/* PRIORITY */}

                <label className={styles.field}>
                  Priority *

                  <select
                    required
                    disabled={busy}
                    value={form.priority}
                    onChange={(event) =>
                      updateField(
                        "priority",
                        event.target.value
                      )
                    }
                  >
                    {priorities.map(
                      (priority) => (
                        <option
                          key={priority}
                          value={priority}
                        >
                          {friendly(priority)}
                        </option>
                      )
                    )}
                  </select>
                </label>

                {/* SCHEDULE DATE */}

                <label className={styles.field}>
                  Scheduled Date *

                  <input
                    type="date"
                    required
                    disabled={busy}
                    value={form.scheduledOn}
                    onChange={(event) =>
                      updateField(
                        "scheduledOn",
                        event.target.value
                      )
                    }
                  />
                </label>
              </div>

              {/* NOTES */}

              <div style={{ marginTop: 18 }}>
                <label className={styles.field}>
                  Follow-up Notes

                  <textarea
                    rows={4}
                    disabled={busy}
                    value={form.notes}
                    placeholder="Enter the purpose or details of the follow-up..."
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
                  onClick={closeAction}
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
                      : "Schedule Follow-up"}
                </button>
              </div>
            </form>
          </article>
        )}

      {/* COMPLETE FOLLOW-UP FORM */}

      {action?.type === "complete" &&
        action.followUp && (
          <article
  ref={actionFormRef}
  className={styles.lifecycleCard}
  style={{ scrollMarginTop: 16 }}
>
            <h3>Complete Follow-up</h3>

            <div className={styles.notice}>
              <strong>
                {action.followUp.title}
              </strong>

              <p>
                Scheduled:{" "}
                {formatDate(
                  action.followUp.scheduledOn
                )}
              </p>
            </div>

            <form onSubmit={completeFollowUp}>
              <div className={styles.formGrid}>

                {/* OUTCOME */}

                <label className={styles.field}>
                  Communication Outcome *

                  <select
                    required
                    disabled={busy}
                    value={completeForm.outcome}
                    onChange={(event) =>
                      updateCompleteField(
                        "outcome",
                        event.target.value
                      )
                    }
                  >
                    {outcomes.map(
                      (outcome) => (
                        <option
                          key={outcome}
                          value={outcome}
                        >
                          {friendly(outcome)}
                        </option>
                      )
                    )}
                  </select>
                </label>

                {/* CONTACT CHANNEL */}

                <label className={styles.field}>
                  Communication Channel

                  <select
                    disabled={busy}
                    value={completeForm.channel}
                    onChange={(event) =>
                      updateCompleteField(
                        "channel",
                        event.target.value
                      )
                    }
                  >
                    <option value="">
                      Keep Existing Channel
                    </option>

                    {channels.map(
                      (channel) => (
                        <option
                          key={channel}
                          value={channel}
                        >
                          {friendly(channel)}
                        </option>
                      )
                    )}
                  </select>
                </label>
              </div>

              {/* COMPLETION NOTES */}

              <div style={{ marginTop: 18 }}>
                <label className={styles.field}>
                  Communication Notes

                  <textarea
                    rows={4}
                    disabled={busy}
                    value={completeForm.notes}
                    placeholder="What happened during the follow-up?"
                    onChange={(event) =>
                      updateCompleteField(
                        "notes",
                        event.target.value
                      )
                    }
                  />
                </label>
              </div>

              {/* NEXT FOLLOW-UP */}

              <div
                className={styles.lifecycleSubcard}
                style={{ marginTop: 20 }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    disabled={busy}
                    checked={
                      completeForm.createNextFollowUp
                    }
                    onChange={(event) =>
                      updateCompleteField(
                        "createNextFollowUp",
                        event.target.checked
                      )
                    }
                  />

                  Schedule next follow-up
                </label>

                <p className={styles.muted}>
                  Automatically create a new
                  pending follow-up after completing
                  the current record.
                </p>

                {completeForm.createNextFollowUp && (
                  <label
                    className={styles.field}
                    style={{ marginTop: 14 }}
                  >
                    Next Follow-up Date *

                    <input
                      type="date"
                      required
                      min={today()}
                      disabled={busy}
                      value={
                        completeForm.nextFollowUpOn
                      }
                      onChange={(event) =>
                        updateCompleteField(
                          "nextFollowUpOn",
                          event.target.value
                        )
                      }
                    />
                  </label>
                )}
              </div>

              <p className={styles.notice}>
                The completed follow-up will remain
                in the student's communication
                history and cannot be reopened.
              </p>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={busy}
                  onClick={closeAction}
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
                    : completeForm.createNextFollowUp
                      ? "Complete & Schedule Next"
                      : "Complete Follow-up"}
                </button>
              </div>
            </form>
          </article>
        )}

      {/* CANCEL FOLLOW-UP FORM */}

      {action?.type === "cancel" &&
        action.followUp && (
          <article
  ref={actionFormRef}
  className={styles.lifecycleCard}
  style={{ scrollMarginTop: 16 }}
>
            <h3>Cancel Follow-up</h3>

            <p className={styles.notice}>
              Follow-up:{" "}
              <strong>
                {action.followUp.title}
              </strong>
            </p>

            <p className={styles.error}>
              Cancellation is permanent.
              The original follow-up record
              will remain in the student's
              history.
            </p>

            <form onSubmit={cancelFollowUp}>
              <label className={styles.field}>
                Cancellation Reason *

                <textarea
                  rows={4}
                  required
                  minLength={3}
                  disabled={busy}
                  value={cancellationReason}
                  placeholder="Enter the reason for cancellation..."
                  onChange={(event) =>
                    setCancellationReason(
                      event.target.value
                    )
                  }
                />
              </label>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={busy}
                  onClick={closeAction}
                >
                  Back
                </button>

                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={
                    busy ||
                    cancellationReason.trim()
                      .length < 3
                  }
                >
                  {busy
                    ? "Processing..."
                    : "Confirm Cancellation"}
                </button>
              </div>
            </form>
          </article>
        )}

      {/* STATUS FILTER */}

      <nav
        className={styles.lifecycleTabs}
        aria-label="Follow-up status filters"
      >
        {filters.map((item) => (
          <button
            type="button"
            key={item.value}
            disabled={busy}
            aria-pressed={
              filter === item.value
            }
            className={
              filter === item.value
                ? styles.lifecycleSelectedTab
                : ""
            }
            onClick={() =>
              setFilter(item.value)
            }
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* SEARCH / PRIORITY FILTER */}

      <div
        className={styles.formGrid}
        style={{ marginBottom: 22 }}
      >
        <label className={styles.field}>
          Search Follow-ups

          <input
            type="search"
            value={search}
            disabled={busy}
            placeholder="Search title, type or notes..."
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </label>

        <label className={styles.field}>
          Filter by Priority

          <select
            value={priorityFilter}
            disabled={busy}
            onChange={(event) =>
              setPriorityFilter(
                event.target.value
              )
            }
          >
            <option value="ALL">
              All Priorities
            </option>

            {priorities.map(
              (priority) => (
                <option
                  key={priority}
                  value={priority}
                >
                  {friendly(priority)}
                </option>
              )
            )}
          </select>
        </label>
      </div>

      {/* RECORD HEADER */}

      <div className={styles.sectionHeader}>
        <h3>Follow-up History</h3>

        <span className={styles.muted}>
          {filteredRecords.length} Records
        </span>
      </div>

      {/* EMPTY STATE */}

      {filteredRecords.length === 0 && (
        <div className={styles.lifecycleEmpty}>
          No follow-up records found.
        </div>
      )}

      {/* FOLLOW-UP RECORDS */}

      {filteredRecords.map((followUp) => (
        <article
          className={styles.lifecycleCard}
          key={followUp.id}
        >
          <div className={styles.lifecycleCardHeader}>
            <div>
              <h4>{followUp.title}</h4>

              <small>
                {friendly(
                  followUp.followUpType
                )}
              </small>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 7,
              }}
            >
              <PriorityBadge
                priority={followUp.priority}
              />

              <StatusBadge
                followUp={followUp}
              />
            </div>
          </div>

          {/* RECORD DETAILS */}

          <div className={styles.lifecycleDetails}>
            <span>
              Scheduled:{" "}
              {formatDate(
                followUp.scheduledOn
              )}
            </span>

            <span>
              Channel:{" "}
              {friendly(
                followUp.channel
              )}
            </span>

            <span>
              Type:{" "}
              {friendly(
                followUp.followUpType
              )}
            </span>

            <span>
              Priority:{" "}
              {friendly(
                followUp.priority
              )}
            </span>

            {followUp.contactedAt && (
              <span>
                Contacted:{" "}
                {formatDateTime(
                  followUp.contactedAt
                )}
              </span>
            )}

            {followUp.completedAt && (
              <span>
                Completed:{" "}
                {formatDateTime(
                  followUp.completedAt
                )}
              </span>
            )}

            {followUp.nextFollowUpOn && (
              <span>
                Next Follow-up:{" "}
                {formatDate(
                  followUp.nextFollowUpOn
                )}
              </span>
            )}
          </div>

          {/* OUTCOME */}

          {followUp.outcome && (
            <p className={styles.muted}>
              <strong>Outcome: </strong>

              {friendly(
                followUp.outcome
              )}
            </p>
          )}

          {/* NOTES */}

          {followUp.notes && (
            <p
              className={styles.muted}
              style={{
                whiteSpace: "pre-wrap",
              }}
            >
              <strong>Notes: </strong>

              {followUp.notes}
            </p>
          )}

          {/* CANCELLATION REASON */}

          {followUp.cancellationReason && (
            <p className={styles.error}>
              Cancellation Reason:{" "}
              {followUp.cancellationReason}
            </p>
          )}

          {/* PENDING ACTIONS */}

          {followUp.status === "PENDING" && (
            <div className={styles.formActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                disabled={
                  busy || action !== null
                }
                onClick={() =>
                  openEdit(followUp)
                }
              >
                Edit / Reschedule
              </button>

              <div className={styles.itemActions}>
                <button
                  type="button"
                  className={styles.dangerButton}
                  disabled={
                    busy || action !== null
                  }
                  onClick={() =>
                    openCancel(followUp)
                  }
                >
                  Cancel Follow-up
                </button>
              </div>

              <button
                type="button"
                className={styles.primaryButton}
                disabled={
                  busy || action !== null
                }
                onClick={() =>
                  openComplete(followUp)
                }
              >
                Complete Follow-up
              </button>
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
