export type Role = "PATIENT" | "DOCTOR" | "RECEPTIONIST" | "LAB_TECH" | "PATHOLOGIST" | "ADMIN";
export interface User { id: string; email: string; name: string; role: Role; branchId?: string | null }
export interface Branch { id: string; name: string; code: string; address?: string; phone?: string }
export interface Doctor { id: string; fullName?: string | null; email?: string | null; specialization?: string; consultationFee?: string; primaryBranchId?: string; branchName?: string; branchCode?: string }
export interface Slot { slotTime: string; available: boolean }
export interface Appointment { id: string; patientId: string; patientName?: string; healthId?: string; doctorId: string; doctorName?: string | null; branchId: string; branchName?: string; appointmentDate: string; slotTime: string; serialNumber: number; status: string; createdAt?: string }
export interface Patient { id: string; healthId: string; fullName: string; phone?: string; dateOfBirth?: string; gender?: string; bloodGroup?: string; version: number }
export interface NotificationItem { id: string; title: string; message: string; type?: string; isRead: boolean; createdAt: string }
export interface LabOrder { id: string; trackingId?: string; patientId: string; patientName?: string; healthId?: string; doctorId?: string | null; branchId: string; branchName?: string; testName: string; price?: string; status: string; createdAt?: string }
export interface Invoice { id: string; patientId: string; patientName?: string; healthId?: string; branchId: string; branchName?: string; totalAmount?: string; paidAmount?: string; discountAmount?: string; refundAmount?: string; dueAmount?: string; status: string; createdAt?: string; transactions?: Transaction[] }
export interface Transaction { id: string; type: string; amount: string; paymentMethod?: string; notes?: string; createdAt: string }
export interface QueueEntry { id: string; appointmentId: string; patientName?: string; healthId?: string; serialNumber: number; status: string; slotTime?: string }
export interface QueueState { doctorId: string; date: string; currentSerial?: number | null; waitingCount?: number; nextPatients?: QueueEntry[]; entries?: QueueEntry[] }
