// src/app/models/medical.models.ts

export interface MedicalMarker {
  id: number;
  markerName: string;
  value: string;
  unit: string | null;
  refRange: string | null;
  status: 'Normal' | 'Abnormal' | 'Critical';
  note: string | null;
}

export interface RecordSummary {
  id: number;
  patientName: string | null;
  reportDate: string | null;  // ISO date string from backend
  reportType: string | null;
  originalFilename: string;
  createdAt: string;          // ISO datetime string
  totalMarkers: number;
  abnormalCount: number;
}

export interface RecordDetail extends RecordSummary {
  markers: MedicalMarker[];
}

export interface UploadResponse {
  success: boolean;
  message: string;
  record: RecordDetail | null;
}
