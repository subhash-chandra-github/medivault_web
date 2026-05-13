// src/app/services/report.service.ts

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { RecordDetail, RecordSummary, UploadResponse } from '../models/medical.models';

/**
 * ReportService
 *
 * Communicates with the Spring Boot REST API at localhost:8080.
 * All methods return Observables — subscribe in components.
 *
 * Environment variable: change API_BASE_URL for production deployment.
 */
@Injectable({
  providedIn: 'root'
})
export class ReportService {

  private readonly http = inject(HttpClient);

  /** Base URL of the Spring Boot backend. Override per environment. */
  private readonly API_BASE = 'http://localhost:8080/api/reports';

  // ─── Upload ────────────────────────────────────────────────────

  /**
   * Uploads a PDF or image file to the backend.
   * Returns the full parsed RecordDetail on success.
   */
  uploadReport(file: File): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file, file.name);

    return this.http.post<UploadResponse>(`${this.API_BASE}/upload`, formData)
      .pipe(catchError(this.handleError));
  }

  // ─── List ──────────────────────────────────────────────────────

  /**
   * Fetches all medical records in newest-first order.
   * Used by the timeline / history sidebar.
   */
  getAllRecords(): Observable<RecordSummary[]> {
    return this.http.get<RecordSummary[]>(this.API_BASE)
      .pipe(catchError(this.handleError));
  }

  // ─── Detail ────────────────────────────────────────────────────

  /**
   * Fetches a single record with all its markers.
   * Used by the smart-table detail view.
   */
  getRecord(id: number): Observable<RecordDetail> {
    return this.http.get<RecordDetail>(`${this.API_BASE}/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─── Delete ────────────────────────────────────────────────────

  deleteRecord(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE}/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─── Error Handler ─────────────────────────────────────────────

  private handleError(error: HttpErrorResponse): Observable<never> {
    let message = 'An unexpected error occurred.';

    if (error.status === 0) {
      message = 'Cannot reach the backend server. Is Spring Boot running on port 8080?';
    } else if (error.status === 400) {
      message = error.error?.message || 'Invalid request.';
    } else if (error.status === 413) {
      message = 'File is too large. Maximum allowed size is 20 MB.';
    } else if (error.status >= 500) {
      message = error.error?.message || 'Server error during analysis. Check backend logs.';
    }

    console.error('[ReportService] HTTP Error:', error);
    return throwError(() => new Error(message));
  }
}
