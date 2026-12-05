export type ImportRowStatus =
  | "VALID"
  | "DUPLICATE"
  | "INVALID";

export type ImportHistoryStatus =
  | "PROCESSING"
  | "COMPLETED"
  | "PARTIAL"
  | "FAILED";

export interface ImportIssue {
  rowNumber: number;
  field: string;
  code: string;
  message: string;
}

export interface ImportStudent {
  fullName: string;
  phone: string;
  email: string | null;
  alternatePhone: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  presentAddress: string | null;
  permanentAddress: string | null;
  guardianName: string | null;
  guardianPhone: string | null;
  emergencyContact: string | null;
  isActive: boolean;
}

export interface ImportAdmission {
  channel: string;
  status: string;
  educationLevel: string | null;
  institution: string | null;
  preferredCourse: string | null;
  referralSource: string | null;
  submittedAt: string | null;
  approvedAt: string | null;
  reviewNotes: string | null;
}

export interface ImportEducation {
  qualification: string;
  institution: string | null;
  boardOrUniversity: string | null;
  subjectOrGroup: string | null;
  passingYear: string | null;
  result: string | null;
}

export interface ImportEnrollment {
  courseCode: string;
  batchCode: string;
  status: string;
  feeAtEnrollment: string;
  enrolledOn: string;
  completedOn: string | null;
  notes: string | null;
}

export interface ImportRow {
  rowNumber: number;
  student: ImportStudent;
  admission: ImportAdmission | null;
  educations: ImportEducation[];
  enrollments: ImportEnrollment[];
  status: ImportRowStatus;
  errors: ImportIssue[];
  warnings: ImportIssue[];
}

export interface ImportPreviewSummary {
  totalRows: number;
  validRows: number;
  duplicateRows: number;
  invalidRows: number;
  expectedStudents: number;
  expectedAdmissions: number;
  expectedEducationRecords: number;
  expectedEnrollments: number;
}

export interface ImportPreview {
  fileName: string;
  fileHash: string;
  previewToken: string;
  summary: ImportPreviewSummary;
  rows: ImportRow[];
  generatedAt: string;
  expiresAt: string;
}

export interface ImportResultSummary {
  totalRows: number;
  successfulRows: number;
  duplicateRows: number;
  failedRows: number;
  createdStudents: number;
  createdAdmissions: number;
  createdEducationRecords: number;
  createdEnrollments: number;
}

export interface ImportResult {
  importId: string;
  message: string;
  summary: ImportResultSummary;
  errors: ImportIssue[];
  completedAt: string;
}

export interface ImportHistory
  extends ImportResultSummary {
  id: string;
  importId: string;
  fileName: string;
  status: ImportHistoryStatus;

  importedBy: {
    id: string;
  } | null;

  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface ImportHistoryDetails
  extends ImportHistory {
  fileHash: string;
  errors: ImportIssue[];
}

export interface ImportHistoryResponse {
  data: ImportHistory[];

  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}