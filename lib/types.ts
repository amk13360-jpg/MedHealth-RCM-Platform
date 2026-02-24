// ─── Core Domain Types ─────────────────────────────────────────────────────

export type UserRole = "admin" | "billing" | "provider" | "finance" | "auditor";

export type ClaimStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "paid"
  | "appealed";

export type PaymentStatus = "pending" | "processing" | "completed" | "failed" | "reversed";

export type Gender = "male" | "female" | "other" | "prefer_not_to_say";

export type MedicalSchemeType =
  | "Discovery Health"
  | "Momentum Health"
  | "Bonitas"
  | "Medshield"
  | "Bankmed"
  | "Fedhealth"
  | "Bestmed"
  | "Selfpay";

// ─── User / Auth ────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  department?: string;
  lastLogin: string;
  isActive: boolean;
  mfaEnabled: boolean;
  createdAt: string;
}

// ─── Patient ─────────────────────────────────────────────────────────────────

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  idNumber: string; // SA ID number
  dateOfBirth: string;
  gender: Gender;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  medicalScheme: MedicalSchemeType;
  membershipNumber: string;
  dependantCode: string;
  mainMember: boolean;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  popiaConsent: boolean;
  popiaConsentDate?: string;
}

// ─── Provider ────────────────────────────────────────────────────────────────

export interface Provider {
  id: string;
  name: string;
  practiceName: string;
  hpcsaNumber: string; // Health Professions Council SA
  practiceNumber: string;
  specialty: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  bankName: string;
  accountNumber: string;
  branchCode: string;
  vatNumber?: string;
  isActive: boolean;
  createdAt: string;
  totalClaims: number;
  totalPaid: number;
}

// ─── Claim ───────────────────────────────────────────────────────────────────

export interface ClaimLineItem {
  id: string;
  icd10Code: string;
  icd10Description: string;
  nappiCode?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Claim {
  id: string;
  claimNumber: string;
  patientId: string;
  patientName: string;
  providerId: string;
  providerName: string;
  medicalScheme: MedicalSchemeType;
  membershipNumber: string;
  serviceDate: string;
  submittedDate: string;
  status: ClaimStatus;
  lineItems: ClaimLineItem[];
  totalAmount: number;
  approvedAmount?: number;
  rejectionReason?: string;
  notes?: string;
  authorisationNumber?: string;
  processedDate?: string;
  processedBy?: string;
}

// ─── Payment ─────────────────────────────────────────────────────────────────

export interface Payment {
  id: string;
  claimId: string;
  claimNumber: string;
  providerId: string;
  providerName: string;
  patientName: string;
  medicalScheme: MedicalSchemeType;
  amount: number;
  status: PaymentStatus;
  paymentDate?: string;
  referenceNumber?: string;
  bankReference?: string;
  paymentMethod: "EFT" | "Cheque" | "Card";
  createdAt: string;
  reconciledAt?: string;
  reconciledBy?: string;
}

// ─── Audit Log ───────────────────────────────────────────────────────────────

export type AuditAction =
  | "LOGIN"
  | "LOGOUT"
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "VIEW"
  | "EXPORT"
  | "APPROVE"
  | "REJECT"
  | "SUBMIT"
  | "RECONCILE";

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: AuditAction;
  resource: string;
  resourceId?: string;
  details: string;
  ipAddress: string;
  timestamp: string;
  success: boolean;
}

// ─── Dashboard Stats ─────────────────────────────────────────────────────────

export interface DashboardStats {
  totalClaims: number;
  pendingClaims: number;
  approvedClaims: number;
  rejectedClaims: number;
  totalRevenue: number;
  pendingPayments: number;
  activePatients: number;
  activeProviders: number;
  claimsByStatus: { status: string; count: number; amount: number }[];
  revenueByMonth: { month: string; revenue: number; claims: number }[];
  claimsByScheme: { scheme: string; count: number; amount: number }[];
  topProviders: { name: string; claims: number; amount: number }[];
}
