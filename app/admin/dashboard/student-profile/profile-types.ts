// =====================================
// COMMON TYPES
// =====================================

export type Nullable<T> = T | null;

export type StudentIdentity = {
  id: string;
  studentId: string;
  fullName: string;
};

// =====================================
// STUDENT PERSONAL INFORMATION
// =====================================

export type StudentInformation = StudentIdentity & {
  phone: string;
  email: Nullable<string>;
  alternatePhone: Nullable<string>;
  dateOfBirth: Nullable<string>;
  gender: Nullable<string>;
  presentAddress: Nullable<string>;
  permanentAddress: Nullable<string>;
  guardianName: Nullable<string>;
  guardianPhone: Nullable<string>;
  emergencyContact: Nullable<string>;
  photo: Nullable<string>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

// =====================================
// PROFILE SUMMARY
// =====================================

export type ProfileSummary = {
  totalApplications: number;
  totalEducationRecords: number;
  totalDocuments: number;

  totalEnrollments: number;
  activeEnrollments: number;
  completedEnrollments: number;

  passedCourses: number;
  failedCourses: number;
  notEvaluatedCourses: number;

  attendancePercentage: Nullable<number>;
  academicPercentage: Nullable<number>;
  totalMarkedClasses: number;

  totalFeeAccounts: number;
  unconfiguredFeeAccounts: number;

  courseFee: string;
  discountAmount: string;
  netPayable: string;
  totalPaid: string;
  totalRefunded: string;
  netPaid: string;
  outstandingDue: string;
  creditBalance: string;

  certificateEligibleCourses: number;
  issuedCertificates: number;

  totalEmploymentRecords: number;
  activeEmployments: number;

  totalBusinesses: number;
  activeBusinesses: number;

  pendingFollowUps: number;
  overdueFollowUps: number;

  careerStatus: string;

  totalActivities: number;
};

// =====================================
// ADMISSION INFORMATION
// =====================================

export type AdmissionRecord = {
  id: string;
  applicationId: string;

  fullName: string;
  phone: string;
  email: Nullable<string>;
  alternatePhone: Nullable<string>;

  dateOfBirth: Nullable<string>;
  gender: Nullable<string>;
  address: Nullable<string>;

  educationLevel: Nullable<string>;
  institution: Nullable<string>;

  preferredCourse: Nullable<string>;
  referralSource: Nullable<string>;

  channel: string;
  status: string;

  reviewNotes: Nullable<string>;

  submittedAt: Nullable<string>;
  approvedAt: Nullable<string>;

  createdAt: string;
  updatedAt: string;
};

// =====================================
// EDUCATIONAL BACKGROUND
// =====================================

export type EducationRecord = {
  id: string;

  qualification: string;
  institution: Nullable<string>;

  boardOrUniversity: Nullable<string>;
  subjectOrGroup: Nullable<string>;

  passingYear: Nullable<number>;
  result: Nullable<string>;

  createdAt: string;
  updatedAt: string;
};

// =====================================
// DOCUMENT INFORMATION
// Document response structure will be
// verified with populated records.
// =====================================

export type StudentDocument = {
  id: string;

  documentType?: string | null;

  title?: string | null;

  fileName?: string | null;
  originalName?: string | null;

  mimeType?: string | null;
  fileSize?: number | null;

  status?: string | null;

  notes?: string | null;

  createdAt?: string;
  updatedAt?: string;

  [key: string]: unknown;
};

// =====================================
// COURSE INFORMATION
// =====================================

export type CourseInformation = {
  id: string;
  name: string;
  code: string;

  description?: Nullable<string>;
  syllabus?: Nullable<string>;
  duration?: Nullable<string>;
  prerequisites?: Nullable<string>;

  standardFee?: string;
  status?: string;

  createdAt?: string;
  updatedAt?: string;
};

// =====================================
// BATCH INFORMATION
// =====================================

export type BatchInformation = {
  id: string;
  batchCode: string;

  title?: Nullable<string>;

  startDate?: Nullable<string>;
  endDate?: Nullable<string>;

  schedule?: Nullable<string>;
  capacity?: Nullable<number>;

  instructorId?: Nullable<string>;

  status?: string;

  createdAt?: string;
  updatedAt?: string;
};

// =====================================
// ENROLLMENT HISTORY
// =====================================

export type EnrollmentHistoryRecord = {
  id: string;

  action: string;

  details: Nullable<
    Record<string, unknown>
  >;

  performedById: Nullable<string>;

  createdAt: string;
};

// =====================================
// COURSE ENROLLMENT
// =====================================

export type EnrollmentRecord = {
  id: string;

  course: CourseInformation;

  batch: BatchInformation;

  status: string;

  feeAtEnrollment: string;

  enrolledOn: string;
  completedOn: Nullable<string>;

  notes: Nullable<string>;

  createdById: Nullable<string>;

  createdAt: string;
  updatedAt: string;

  history: EnrollmentHistoryRecord[];
};

// =====================================
// ATTENDANCE SUMMARY
// =====================================

export type AttendanceSummary = {
  present: number;
  absent: number;
  late: number;
  excused: number;

  totalMarked: number;
  countedClasses: number;
  attendedClasses: number;

  attendancePercentage: Nullable<number>;
};

// =====================================
// ATTENDANCE SESSION
// =====================================

export type AttendanceSession = {
  id: string;

  sessionDate: string;

  startTime: Nullable<string>;
  endTime: Nullable<string>;

  topic: string;

  status: string;
};

// =====================================
// ATTENDANCE HISTORY
// =====================================

export type AttendanceRecord = {
  id: string;

  enrollmentId: string;

  course: CourseInformation;

  batch: BatchInformation;

  session: AttendanceSession;

  attendanceStatus: string;

  remarks: Nullable<string>;

  updatedAt: string;
};

// =====================================
// COMPLETE ATTENDANCE REPORT
// =====================================

export type AttendanceReport = {
  student: StudentIdentity;

  summary: AttendanceSummary;

  history: AttendanceRecord[];
};

// =====================================
// ACADEMIC SUMMARY
// =====================================

export type AcademicSummary = {
  graded: number;
  absent: number;
  excused: number;

  passed: number;
  failed: number;

  totalMarks: number;
  totalMaxMarks: number;

  percentage: Nullable<number>;
};

// =====================================
// ASSESSMENT INFORMATION
// =====================================

export type AssessmentInformation = {
  id: string;

  title: string;
  type: string;

  assessmentDate: Nullable<string>;

  status: string;

  description?: Nullable<string>;

  maxMarks?: number;
  passMarks?: number;

  createdAt?: string;
  updatedAt?: string;
};

// =====================================
// ACADEMIC RESULT
// =====================================

export type AcademicResult = {
  id: string;

  enrollmentId: string;

  status: string;

  marksObtained: Nullable<number>;

  maxMarks: number;
  passMarks: number;

  percentage: Nullable<number>;

  passed: Nullable<boolean>;

  feedback: Nullable<string>;

  gradedById: Nullable<string>;
  gradedAt: Nullable<string>;

  updatedAt: string;

  course: CourseInformation;

  batch: BatchInformation;

  assessment: AssessmentInformation;
};

// =====================================
// COMPLETE ACADEMIC REPORT
// =====================================

export type AcademicReport = {
  student: StudentIdentity;

  summary: AcademicSummary;

  history: AcademicResult[];
};

// =====================================
// FINAL EXAMINATION ATTEMPT
// =====================================

export type FinalExamAttempt = {
  id: string;

  attemptNumber: number;

  maxMarks: number;
  passMarks: number;

  marksObtained: number;

  status: string;

  examDate: Nullable<string>;

  feedback: Nullable<string>;

  finalizedById: Nullable<string>;

  finalizedAt: string;

  enrollment?: {
    id: string;

    status: string;

    enrolledOn: string;

    completedOn: Nullable<string>;
  };

  assessmentResult?: {
    id: string;

    assessment: AssessmentInformation;

    marksObtained: Nullable<number>;

    status: string;

    feedback: Nullable<string>;
  };
};

// =====================================
// CERTIFICATE RECORD
// =====================================

export type CertificateRecord = {
  id: string;

  certificateNumber: string;

  enrollment: {
    id: string;

    course: CourseInformation;

    batch: BatchInformation;

    status: string;

    enrolledOn: string;
    completedOn: Nullable<string>;
  };

  finalResult: FinalExamAttempt;

  studentName: string;
  courseName: string;
  batchCode: string;

  courseCompletedOn: string;

  issuedOn: string;

  status: string;

  notes: Nullable<string>;

  issuedById: Nullable<string>;

  revokedAt: Nullable<string>;

  revokedById: Nullable<string>;

  revocationReason: Nullable<string>;

  createdAt: string;
  updatedAt: string;
};

// =====================================
// COURSE FINAL EXAMINATION HISTORY
// =====================================

export type FinalExamination = {
  enrollmentId: string;

  enrollmentStatus: string;

  enrolledOn: string;
  completedOn: Nullable<string>;

  course: CourseInformation;

  batch: BatchInformation;

  finalResultStatus: string;

  totalAttempts: number;

  currentResult: Nullable<FinalExamAttempt>;

  examinationHistory: FinalExamAttempt[];

  certificateEligible: boolean;

  certificate: Nullable<CertificateRecord>;
};

// =====================================
// CERTIFICATE HISTORY
// =====================================

export type CertificateHistory = {
  student: StudentIdentity;

  totalCertificates: number;

  issuedCertificates: number;

  revokedCertificates: number;

  certificates: CertificateRecord[];
};

// =====================================
// FINANCE SUMMARY
// =====================================

export type FinanceSummary = {
  courseFee: string;

  discountAmount: string;

  netPayable: string;

  totalPaid: string;

  totalRefunded: string;

  netPaid: string;

  outstandingDue: string;

  creditBalance: string;
};

// =====================================
// FEE ACCOUNT SUMMARY
// =====================================

export type FeeAccountSummary =
  FinanceSummary & {
    paymentStatus:
      | "UNPAID"
      | "PARTIAL"
      | "PAID"
      | "CREDIT";
  };

// =====================================
// FEE TRANSACTION
// =====================================

export type FeeTransaction = {
  id: string;

  type: string;

  amount: string;

  method: string;

  transactionDate: string;

  referenceNumber: Nullable<string>;

  remarks: Nullable<string>;

  status: string;

  recordedById: Nullable<string>;

  voidedById: Nullable<string>;

  voidedAt: Nullable<string>;

  voidReason: Nullable<string>;

  createdAt: string;
};

// =====================================
// STUDENT FEE ACCOUNT
// =====================================

export type FeeAccount = {
  id: string;

  enrollment: {
    id: string;

    status: string;

    student: StudentIdentity;

    course: CourseInformation;

    batch: BatchInformation;
  };

  courseFee: string;

  discountAmount: string;

  dueDate: Nullable<string>;

  remarks: Nullable<string>;

  createdById: Nullable<string>;

  createdAt: string;
  updatedAt: string;

  summary: FeeAccountSummary;

  transactions: FeeTransaction[];
};

// =====================================
// ENROLLMENT FINANCE RECORD
// =====================================

export type EnrollmentFinanceRecord = {
  enrollmentId: string;

  enrollmentStatus: string;

  course: CourseInformation;

  batch: BatchInformation;

  feeAccount: Nullable<FeeAccount>;
};

// =====================================
// COMPLETE FINANCE REPORT
// =====================================

export type FinanceReport = {
  student: StudentIdentity;

  totalEnrollments: number;

  configuredAccounts: number;

  summary: FinanceSummary;

  enrollments: EnrollmentFinanceRecord[];
};

// =====================================
// EMPLOYMENT RECORD
// =====================================

export type EmploymentRecord = {
  id: string;

  companyName: string;
  designation: string;

  department: Nullable<string>;
  officeLocation: Nullable<string>;

  employmentType: string;

  source: string;

  joiningDate: string;

  leavingDate: Nullable<string>;

  status: string;

  monthlySalary: Nullable<string | number>;

  salaryCurrency: string;

  contactPerson: Nullable<string>;

  contactPhone: Nullable<string>;

  leavingReason: Nullable<string>;

  notes: Nullable<string>;

  createdById: Nullable<string>;
  updatedById: Nullable<string>;

  createdAt: string;
  updatedAt: string;
};

// =====================================
// EMPLOYMENT HISTORY
// =====================================

export type EmploymentHistory = {
  student: StudentIdentity;

  employmentStatus: string;

  totalEmployments: number;

  activeEmployments: number;

  endedEmployments: number;

  academyPlacementCount: number;

  academyReferralCount: number;

  currentEmployments: EmploymentRecord[];

  previousEmployments: EmploymentRecord[];

  history: EmploymentRecord[];
};

// =====================================
// BUSINESS SUPPORT RECORD
// =====================================

export type BusinessSupportRecord = {
  id: string;

  supportType: string;

  title: string;

  description: Nullable<string>;

  status: string;

  requestedOn: string;

  completedOn: Nullable<string>;

  assignedToId: Nullable<string>;

  outcome: Nullable<string>;

  notes: Nullable<string>;

  createdById: Nullable<string>;
  updatedById: Nullable<string>;

  createdAt: string;
  updatedAt: string;
};

// =====================================
// BUSINESS RECORD
// =====================================

export type BusinessRecord = {
  id: string;

  businessName: string;

  businessType: string;

  source: string;

  status: string;

  startedOn: Nullable<string>;

  closedOn: Nullable<string>;

  officeAddress: Nullable<string>;

  businessPhone: Nullable<string>;

  businessEmail: Nullable<string>;

  website: Nullable<string>;

  facebookPage: Nullable<string>;

  tradeLicenseNumber: Nullable<string>;

  civilAviationRegistration: Nullable<string>;

  iataNumber: Nullable<string>;

  closureReason: Nullable<string>;

  notes: Nullable<string>;

  createdById: Nullable<string>;
  updatedById: Nullable<string>;

  createdAt: string;
  updatedAt: string;

  supports: BusinessSupportRecord[];
};

// =====================================
// BUSINESS HISTORY
// =====================================

export type BusinessHistory = {
  student: StudentIdentity;

  totalBusinesses: number;

  activeBusinesses: number;

  planningBusinesses: number;

  onHoldBusinesses: number;

  closedBusinesses: number;

  academySupportedBusinesses: number;

  totalSupportRecords: number;

  businesses: BusinessRecord[];
};

// =====================================
// FOLLOW-UP RECORD
// =====================================

export type FollowUpRecord = {
  id: string;

  title: string;

  followUpType: string;

  channel: string;

  priority: string;

  status: string;

  scheduledOn: string;

  contactedAt: Nullable<string>;

  outcome: Nullable<string>;

  notes: Nullable<string>;

  nextFollowUpOn: Nullable<string>;

  assignedToId: Nullable<string>;

  completedAt: Nullable<string>;

  completedById: Nullable<string>;

  cancellationReason: Nullable<string>;

  createdById: Nullable<string>;
  updatedById: Nullable<string>;

  createdAt: string;
  updatedAt: string;

  isOverdue?: boolean;

  isDueToday?: boolean;
};

// =====================================
// FOLLOW-UP HISTORY
// =====================================

export type FollowUpHistory = {
  student: StudentIdentity;

  totalFollowUps: number;

  pendingFollowUps: number;

  completedFollowUps: number;

  cancelledFollowUps: number;

  overdueFollowUps: number;

  todayFollowUps: number;

  upcomingFollowUps: number;

  nextPendingFollowUp: Nullable<FollowUpRecord>;

  history: FollowUpRecord[];
};

// =====================================
// STUDENT ACTIVITY HISTORY
// =====================================

export type ActivityRecord = {
  id: string;

  activityType: string;

  description: string;

  metadata: Nullable<
    Record<string, unknown>
  >;

  createdAt: string;
};

// =====================================
// COMPLETE STUDENT 360 PROFILE RESPONSE
// =====================================

export type CompleteStudentProfile = {
  generatedAt: string;

  summary: ProfileSummary;

  student: StudentInformation;

  admissions: AdmissionRecord[];

  educations: EducationRecord[];

  documents: StudentDocument[];

  enrollments: EnrollmentRecord[];

  attendance: AttendanceReport;

  academic: AcademicReport;

  finalExaminations: FinalExamination[];

  finance: FinanceReport;

  certificates: CertificateHistory;

  employment: EmploymentHistory;

  businesses: BusinessHistory;

  followUps: FollowUpHistory;

  activities: ActivityRecord[];
};