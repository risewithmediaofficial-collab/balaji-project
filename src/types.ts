export type UserRole = 'teacher';

export interface User {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  institution?: string;
  staffId?: string;
}

export interface Student {
  id: string;
  registerId: string;
  name: string;
  photoURL?: string;
  faceDescriptor?: number[]; // Serialized Float32Array from face-api
  attendanceCount?: number;
}

export interface Attendance {
  id?: string;
  studentId: string;
  timestamp: any; // Firestore Timestamp
  date: string; // YYYY-MM-DD
  status: 'present' | 'late' | 'absent';
  confidence: number;
}

export interface Class {
  classId: string;
  name: string;
  teacherId: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
  }
}
