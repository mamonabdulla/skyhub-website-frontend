"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";

import {
  authenticatedFetch,
  readApiError,
} from "../../lib/admin-auth";

import { useAdmin } from "../admin-context";

import styles from "./student-profile.module.css";

// =====================================
// TYPES
// =====================================

type StudentSearchItem = {
  id: string;
  studentId: string;
  fullName: string;
  phone: string;
  email: string | null;
  alternatePhone: string | null;
  photo: string | null;
  isActive: boolean;
  createdAt: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type SearchResponse = {
  search: string;
  data: StudentSearchItem[];
  pagination: Pagination;
};

// =====================================
// CONFIGURATION
// =====================================

const PAGE_SIZE = 12;

const SUGGESTION_LIMIT = 6;

const SEARCH_DEBOUNCE_MS = 350;

const PROFILE_PATH =
  "/admin/dashboard/student-profile";

// =====================================
// HELPERS
// =====================================

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

// =====================================
// STUDENT AVATAR
// =====================================

function StudentAvatar({
  student,
}: {
  student: StudentSearchItem;
}) {
  const [imageFailed, setImageFailed] =
    useState(false);

  // Accept only local image paths here.
  // Private document URLs must use
  // their existing authorized mechanism.

  const photo =
    student.photo &&
    student.photo.startsWith("/") &&
    !student.photo.startsWith("//") &&
    !student.photo.includes("\\")
      ? student.photo
      : null;

  return (
    <div className={styles.studentAvatar}>
      {photo && !imageFailed ? (
        <img
          src={photo}
          alt={`${student.fullName} profile`}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span>
          {getInitials(student.fullName)}
        </span>
      )}
    </div>
  );
}

// =====================================
// ICONS
// =====================================

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m16 16 5 5" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="2"
      />

      <circle cx="9" cy="10" r="2" />

      <path d="M5.5 16c0-4 7-4 7 0" />

      <path d="M15 9h3M15 13h3M15 17h2" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

// =====================================
// STUDENT PROFILE SEARCH PAGE
// =====================================

export default function StudentProfilePage() {
  const admin = useAdmin();

  const canAccess =
    admin.role === "SUPER_ADMIN" ||
    admin.role === "ADMIN";

  // =====================================
  // EXISTING SEARCH STATES
  // =====================================

  const [keyword, setKeyword] =
    useState("");

  const [activeSearch, setActiveSearch] =
    useState("");

  const [students, setStudents] =
    useState<StudentSearchItem[]>([]);

  const [pagination, setPagination] =
    useState<Pagination>({
      page: 1,
      limit: PAGE_SIZE,
      total: 0,
      totalPages: 0,
    });

  const [loading, setLoading] =
    useState(false);

  const [searched, setSearched] =
    useState(false);

  const [error, setError] =
    useState("");

  const requestRef =
    useRef<AbortController | null>(null);

  // =====================================
  // AUTOCOMPLETE STATES
  // =====================================

  const [suggestions, setSuggestions] =
    useState<StudentSearchItem[]>([]);

  const [
    suggestionLoading,
    setSuggestionLoading,
  ] = useState(false);

  const [
    suggestionError,
    setSuggestionError,
  ] = useState("");

  const [
    suggestionsOpen,
    setSuggestionsOpen,
  ] = useState(false);

  const [
    suggestionKeyword,
    setSuggestionKeyword,
  ] = useState("");

  const [
    suggestionTotal,
    setSuggestionTotal,
  ] = useState(0);

  const suggestionRequestRef =
    useRef<AbortController | null>(null);

  const searchContainerRef =
    useRef<HTMLDivElement | null>(null);

  const searchInputRef =
    useRef<HTMLInputElement | null>(null);

  const suggestionTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(
      null
    );

  const trimmedKeyword = keyword.trim();

  const canShowSuggestions =
    canAccess &&
    suggestionsOpen &&
    !loading &&
    trimmedKeyword.length >= 2 &&
    trimmedKeyword.length <= 150;

  const suggestionsReady =
    suggestionKeyword === trimmedKeyword;

  // =====================================
  // REQUEST CLEANUP
  // =====================================

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;

      suggestionRequestRef.current?.abort();
      suggestionRequestRef.current = null;

      if (suggestionTimerRef.current !== null) {
        clearTimeout(
          suggestionTimerRef.current
        );

        suggestionTimerRef.current = null;
      }
    };
  }, []);

  // =====================================
  // CLOSE AUTOCOMPLETE
  // =====================================

  function closeSuggestions() {
    setSuggestionsOpen(false);

    if (suggestionTimerRef.current !== null) {
      clearTimeout(
        suggestionTimerRef.current
      );

      suggestionTimerRef.current = null;
    }

    suggestionRequestRef.current?.abort();
    suggestionRequestRef.current = null;

    setSuggestionLoading(false);
  }

  // =====================================
  // CLOSE ON OUTSIDE CLICK
  // =====================================

  useEffect(() => {
    if (!suggestionsOpen) return;

    function handleOutsideClick(
      event: PointerEvent
    ) {
      const container =
        searchContainerRef.current;

      if (
        container &&
        event.target instanceof Node &&
        !container.contains(event.target)
      ) {
        setSuggestionsOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };
  }, [suggestionsOpen]);

  // =====================================
  // LIVE SEARCH AUTOCOMPLETE
  // =====================================

  useEffect(() => {
    if (
      !canAccess ||
      !suggestionsOpen ||
      loading ||
      trimmedKeyword.length < 2 ||
      trimmedKeyword.length > 150
    ) {
      return;
    }

    const controller =
      new AbortController();

    let active = true;

    suggestionRequestRef.current?.abort();

    suggestionRequestRef.current =
      controller;

    setSuggestions([]);
    setSuggestionKeyword("");
    setSuggestionTotal(0);
    setSuggestionError("");
    setSuggestionLoading(true);

    suggestionTimerRef.current = setTimeout(
      async () => {
        suggestionTimerRef.current = null;

        try {
          const params = new URLSearchParams({
            search: trimmedKeyword,
            page: "1",
            limit: String(SUGGESTION_LIMIT),
          });

          const response =
            await authenticatedFetch(
              `/student-profile/search?${params.toString()}`,
              {
                method: "GET",
                signal: controller.signal,
              }
            );

          if (!response.ok) {
            throw new Error(
              await readApiError(response)
            );
          }

          const result =
            (await response.json()) as SearchResponse;

          if (
            !Array.isArray(result.data) ||
            !result.pagination ||
            typeof result.pagination.total !==
              "number"
          ) {
            throw new Error(
              "Invalid student suggestion response."
            );
          }

          if (
            !active ||
            controller.signal.aborted ||
            suggestionRequestRef.current !==
              controller
          ) {
            return;
          }

          setSuggestions(result.data);

          setSuggestionTotal(
            result.pagination.total
          );

          setSuggestionKeyword(
            trimmedKeyword
          );
        } catch {
          if (
            !active ||
            controller.signal.aborted ||
            suggestionRequestRef.current !==
              controller
          ) {
            return;
          }

          setSuggestions([]);

          setSuggestionKeyword(
            trimmedKeyword
          );

          setSuggestionError(
            "Unable to load suggestions. Please use the Search button."
          );
        } finally {
          if (
            active &&
            !controller.signal.aborted &&
            suggestionRequestRef.current ===
              controller
          ) {
            setSuggestionLoading(false);

            suggestionRequestRef.current =
              null;
          }
        }
      },
      SEARCH_DEBOUNCE_MS
    );

    return () => {
      active = false;

      if (
        suggestionTimerRef.current !== null
      ) {
        clearTimeout(
          suggestionTimerRef.current
        );

        suggestionTimerRef.current = null;
      }

      controller.abort();

      if (
        suggestionRequestRef.current ===
        controller
      ) {
        suggestionRequestRef.current =
          null;
      }
    };
  }, [
    trimmedKeyword,
    canAccess,
    suggestionsOpen,
    loading,
  ]);

  // =====================================
  // INPUT CHANGE
  // =====================================

  function handleKeywordChange(
    value: string
  ) {
    // Prevent previous suggestions from
    // appearing for a newly entered keyword.

    suggestionRequestRef.current?.abort();
    suggestionRequestRef.current = null;

    if (
      suggestionTimerRef.current !== null
    ) {
      clearTimeout(
        suggestionTimerRef.current
      );

      suggestionTimerRef.current = null;
    }

    // Cancel any previous manual search.

    requestRef.current?.abort();
    requestRef.current = null;

    setLoading(false);

    setKeyword(value);

    setError("");

    setSuggestions([]);
    setSuggestionKeyword("");
    setSuggestionTotal(0);
    setSuggestionError("");

    const valid =
      value.trim().length >= 2 &&
      value.trim().length <= 150;

    setSuggestionLoading(valid);

    setSuggestionsOpen(valid);

    // Clear outdated search results.

    setActiveSearch("");
    setStudents([]);
    setSearched(false);

    setPagination({
      page: 1,
      limit: PAGE_SIZE,
      total: 0,
      totalPages: 0,
    });
  }

  // =====================================
  // MANUAL SEARCH REQUEST
  // =====================================

  async function searchStudents(
    search: string,
    page = 1
  ) {
    if (!canAccess) return;

    const value = search.trim();

    if (value.length < 2) {
      setError(
        "Please enter at least 2 characters."
      );
      return;
    }

    if (value.length > 150) {
      setError(
        "Search cannot exceed 150 characters."
      );
      return;
    }

    closeSuggestions();

    // Cancel previous search request.

    requestRef.current?.abort();

    const controller = new AbortController();

    requestRef.current = controller;

    setLoading(true);
    setError("");
    setSearched(false);
    setActiveSearch(value);
    setStudents([]);

    setPagination({
      page,
      limit: PAGE_SIZE,
      total: 0,
      totalPages: 0,
    });

    try {
      const params = new URLSearchParams({
        search: value,
        page: String(page),
        limit: String(PAGE_SIZE),
      });

      const response =
        await authenticatedFetch(
          `/student-profile/search?${params.toString()}`,
          {
            method: "GET",
            signal: controller.signal,
          }
        );

      if (!response.ok) {
        throw new Error(
          await readApiError(response)
        );
      }

      const result =
        (await response.json()) as SearchResponse;

      if (
        !Array.isArray(result.data) ||
        !result.pagination
      ) {
        throw new Error(
          "Invalid student search response."
        );
      }

      if (
        controller.signal.aborted ||
        requestRef.current !== controller
      ) {
        return;
      }

      setStudents(result.data);

      setPagination(result.pagination);

      setSearched(true);
    } catch (error) {
      if (
        controller.signal.aborted ||
        requestRef.current !== controller
      ) {
        return;
      }

      setError(
        error instanceof Error
          ? error.message
          : "Unable to search students."
      );
    } finally {
      if (
        requestRef.current === controller
      ) {
        setLoading(false);
        requestRef.current = null;
      }
    }
  }

  // =====================================
  // FORM SUBMISSION
  // =====================================

  function handleSearch(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    closeSuggestions();

    void searchStudents(keyword, 1);
  }

  // =====================================
  // CLEAR SEARCH
  // =====================================

  function clearSearch() {
    requestRef.current?.abort();

    requestRef.current = null;

    closeSuggestions();

    setKeyword("");
    setActiveSearch("");
    setStudents([]);
    setError("");
    setLoading(false);
    setSearched(false);

    setSuggestions([]);
    setSuggestionKeyword("");
    setSuggestionTotal(0);
    setSuggestionError("");
    setSuggestionLoading(false);

    setPagination({
      page: 1,
      limit: PAGE_SIZE,
      total: 0,
      totalPages: 0,
    });

    searchInputRef.current?.focus();
  }

  // =====================================
  // ACCESS RESTRICTION
  // =====================================

  if (!canAccess) {
    return (
      <main className={styles.page}>
        <div
          className={styles.errorBox}
          role="alert"
        >
          You do not have permission to
          access Student 360° Profile.
        </div>
      </main>
    );
  }

  // =====================================
  // PAGE INTERFACE
  // =====================================

  return (
    <main className={styles.page}>
      {/* PAGE HEADER */}

      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>
            STUDENT RECORD MANAGEMENT
          </span>

          <h1>Student 360° Profile</h1>

          <p>
            Search and explore the complete
            journey of any student, from
            admission to academic performance,
            financial records and career
            development.
          </p>
        </div>

        <div className={styles.heroIcon}>
          <ProfileIcon />
        </div>
      </section>

      {/* SEARCH SECTION */}

      <section
        className={styles.searchPanel}
        aria-labelledby="student-search-title"
      >
        <div className={styles.sectionHeading}>
          <h2 id="student-search-title">
            Find a Student
          </h2>

          <p>
            Enter any student information
            to find their complete record.
          </p>
        </div>

        <form
          className={styles.searchForm}
          onSubmit={handleSearch}
        >
          {/* =============================
              LIVE SEARCH INPUT
          ============================= */}

          <div
            ref={searchContainerRef}
            className={styles.searchInputWrap}
            onBlur={(event) => {
              const nextElement =
                event.relatedTarget;

              if (
                !(nextElement instanceof Node) ||
                !event.currentTarget.contains(
                  nextElement
                )
              ) {
                closeSuggestions();
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();

                searchInputRef.current?.focus();

                closeSuggestions();
              }

              if (
                event.key === "ArrowDown" &&
                event.target ===
                  searchInputRef.current &&
                canShowSuggestions &&
                suggestionsReady &&
                suggestions.length > 0
              ) {
                event.preventDefault();

                searchContainerRef.current
                  ?.querySelector<HTMLAnchorElement>(
                    "[data-student-suggestion]"
                  )
                  ?.focus();
              }
            }}
          >
            <span className={styles.searchIcon}>
              <SearchIcon />
            </span>

            <input
              ref={searchInputRef}
              className={styles.searchInput}
              type="search"
              value={keyword}
              onChange={(event) =>
                handleKeywordChange(
                  event.target.value
                )
              }
              onFocus={() => {
                if (
                  trimmedKeyword.length >= 2 &&
                  trimmedKeyword.length <= 150 &&
                  !loading
                ) {
                  setSuggestionsOpen(true);
                }
              }}
              placeholder="Name, Student ID, Phone or Email..."
              aria-label="Search students"
              aria-controls={
                canShowSuggestions
                  ? "student-search-suggestions"
                  : undefined
              }
              minLength={2}
              maxLength={150}
              autoComplete="off"
              required
            />

            {/* ===========================
                AUTOCOMPLETE DROPDOWN
            =========================== */}

            {canShowSuggestions && (
              <div
                id="student-search-suggestions"
                className={styles.suggestionsDropdown}
                aria-label="Student search suggestions"
              >
                {/* SUGGESTION HEADER */}

                <div
                  className={styles.suggestionsHeader}
                >
                  <span>
                    Matching Students
                  </span>

                  {suggestionsReady &&
                    !suggestionLoading &&
                    !suggestionError && (
                      <small>
                        {suggestionTotal} found
                      </small>
                    )}
                </div>

                {/* LOADING SUGGESTIONS */}

                {(suggestionLoading ||
                  !suggestionsReady) && (
                  <div
                    className={
                      styles.suggestionsState
                    }
                    role="status"
                  >
                    <span
                      className={
                        styles.suggestionSpinner
                      }
                      aria-hidden="true"
                    />

                    <span>
                      Searching students...
                    </span>
                  </div>
                )}

                {/* SUGGESTION ERROR */}

                {suggestionsReady &&
                  !suggestionLoading &&
                  suggestionError && (
                    <div
                      className={
                        styles.suggestionsState
                      }
                      role="status"
                    >
                      {suggestionError}
                    </div>
                  )}

                {/* NO MATCHING STUDENTS */}

                {suggestionsReady &&
                  !suggestionLoading &&
                  !suggestionError &&
                  suggestions.length === 0 && (
                    <div
                      className={
                        styles.suggestionsState
                      }
                      role="status"
                    >
                      <SearchIcon />

                      <span>
                        No matching students found.
                      </span>
                    </div>
                  )}

                {/* MATCHING STUDENTS */}

                {suggestionsReady &&
                  !suggestionLoading &&
                  !suggestionError &&
                  suggestions.length > 0 && (
                    <>
                      <div
                        className={
                          styles.suggestionsList
                        }
                      >
                        {suggestions.map(
                          (student) => (
                            <Link
                              key={student.id}
                              href={`${PROFILE_PATH}/${student.id}`}
                              className={
                                styles.suggestionItem
                              }
                              data-student-suggestion
                              prefetch={false}
                              onClick={
                                closeSuggestions
                              }
                            >
                              <div
                                className={
                                  styles.suggestionAvatar
                                }
                              >
                                <StudentAvatar
                                  student={student}
                                />
                              </div>

                              <div
                                className={
                                  styles.suggestionIdentity
                                }
                              >
                                <strong>
                                  {student.fullName}
                                </strong>

                                <span>
                                  {student.studentId}
                                </span>

                                <small>
                                  {student.phone ||
                                    "No phone number"}
                                </small>
                              </div>

                              <div
                                className={
                                  styles.suggestionRight
                                }
                              >
                                <span
                                  className={
                                    student.isActive
                                      ? styles.suggestionActive
                                      : styles.suggestionInactive
                                  }
                                >
                                  {student.isActive
                                    ? "Active"
                                    : "Inactive"}
                                </span>

                                <ChevronRightIcon />
                              </div>
                            </Link>
                          )
                        )}
                      </div>

                      {/* VIEW ALL RESULTS */}

                      <button
                        type="button"
                        className={
                          styles.viewAllSuggestions
                        }
                        onClick={() => {
                          void searchStudents(
                            keyword,
                            1
                          );
                        }}
                      >
                        <span>
                          View all{" "}
                          {suggestionTotal}{" "}
                          {suggestionTotal === 1
                            ? "result"
                            : "results"}
                        </span>

                        <span aria-hidden="true">
                          →
                        </span>
                      </button>
                    </>
                  )}
              </div>
            )}
          </div>

          {/* MANUAL SEARCH BUTTON */}

          <button
            className={styles.searchButton}
            type="submit"
            disabled={
              loading ||
              keyword.trim().length < 2
            }
          >
            <SearchIcon />

            {loading
              ? "Searching..."
              : "Search Student"}
          </button>

          {/* CLEAR BUTTON */}

          {(keyword || searched || loading) && (
            <button
              type="button"
              className={styles.clearButton}
              onClick={clearSearch}
            >
              Clear
            </button>
          )}
        </form>

        <div className={styles.searchHints}>
          <span>Student Name</span>
          <span>Student ID</span>
          <span>Phone Number</span>
          <span>Alternate Phone</span>
          <span>Email Address</span>
        </div>
      </section>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          className={styles.errorBox}
          role="alert"
        >
          {error}
        </div>
      )}

      {/* LOADING STATE */}

      {loading && (
        <div
          className={styles.emptyState}
          role="status"
          aria-live="polite"
        >
          <span
            className={styles.spinner}
            aria-hidden="true"
          />

          <h3>Searching students...</h3>

          <p>
            Retrieving matching student records.
          </p>
        </div>
      )}

      {/* INITIAL STATE */}

      {!searched && !loading && !error && (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <ProfileIcon />
          </div>

          <h3>Find any student profile</h3>

          <p>
            Start typing a student&apos;s name,
            student ID, phone number or email
            address to see matching profiles.
          </p>
        </div>
      )}

      {/* SEARCH RESULTS */}

      {searched && !loading && (
        <section
          className={styles.resultsSection}
          aria-live="polite"
        >
          <div className={styles.resultsHeader}>
            <div>
              <h2>Search Results</h2>

              <p>
                Showing matches for
                {" "}
                <strong>
                  &ldquo;{activeSearch}&rdquo;
                </strong>
              </p>
            </div>

            <span className={styles.resultCount}>
              {pagination.total}
              {" "}
              {pagination.total === 1
                ? "student"
                : "students"}
              {" "}found
            </span>
          </div>

          {/* NO RESULTS */}

          {students.length === 0 && (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <SearchIcon />
              </div>

              <h3>No students found</h3>

              <p>
                Try a different name,
                student ID or contact number.
              </p>
            </div>
          )}

          {/* STUDENT CARDS */}

          {students.length > 0 && (
            <div className={styles.studentGrid}>
              {students.map((student) => (
                <article
                  key={student.id}
                  className={styles.studentCard}
                >
                  <div className={styles.cardTop}>
                    <StudentAvatar
                      student={student}
                    />

                    <div className={styles.studentIdentity}>
                      <h3>{student.fullName}</h3>

                      <p>{student.studentId}</p>

                      <span
                        className={
                          student.isActive
                            ? styles.activeBadge
                            : styles.inactiveBadge
                        }
                      >
                        <span
                          className={styles.statusDot}
                        />

                        {student.isActive
                          ? "Active Student"
                          : "Inactive Student"}
                      </span>
                    </div>
                  </div>

                  <dl className={styles.contactList}>
                    <div className={styles.contactRow}>
                      <dt>Phone</dt>

                      <dd>
                        {student.phone || "—"}
                      </dd>
                    </div>

                    <div className={styles.contactRow}>
                      <dt>Alternate Phone</dt>

                      <dd>
                        {student.alternatePhone ||
                          "—"}
                      </dd>
                    </div>

                    <div className={styles.contactRow}>
                      <dt>Email</dt>

                      <dd>
                        {student.email ||
                          "Not provided"}
                      </dd>
                    </div>

                    <div className={styles.contactRow}>
                      <dt>Student Since</dt>

                      <dd>
                        {formatDate(
                          student.createdAt
                        )}
                      </dd>
                    </div>
                  </dl>

                  <Link
                    href={`${PROFILE_PATH}/${student.id}`}
                    className={styles.profileButton}
                    prefetch={false}
                  >
                    <span>View Full Profile</span>

                    <span aria-hidden="true">
                      →
                    </span>
                  </Link>
                </article>
              ))}
            </div>
          )}

          {/* PAGINATION */}

          {pagination.totalPages > 1 && (
            <div className={styles.pagination}>
              <span>
                Page {pagination.page} of
                {" "}
                {pagination.totalPages}
              </span>

              <div className={styles.paginationActions}>
                <button
                  type="button"
                  disabled={
                    loading ||
                    pagination.page <= 1
                  }
                  onClick={() =>
                    void searchStudents(
                      activeSearch,
                      pagination.page - 1
                    )
                  }
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    loading ||
                    pagination.page >=
                      pagination.totalPages
                  }
                  onClick={() =>
                    void searchStudents(
                      activeSearch,
                      pagination.page + 1
                    )
                  }
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}