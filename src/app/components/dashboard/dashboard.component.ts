// src/app/components/dashboard/dashboard.component.ts

import {
  Component, OnInit, inject, signal, computed
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ReportService } from '../../services/report.service';
import { AuthService } from '../../services/auth.service';
import { RecordDetail, RecordSummary } from '../../models/medical.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {

  private reportService = inject(ReportService);
  private router        = inject(Router);
  auth                  = inject(AuthService);

  // ── State signals ──────────────────────────────────────────
  records   = signal<RecordSummary[]>([]);
  selected  = signal<RecordDetail | null>(null);
  uploading = signal(false);
  error     = signal<string | null>(null);
  success   = signal<string | null>(null);
  dragOver  = signal(false);

  // ── Computed stats for current detail ────────────────────
  normalCount   = computed(() => this.selected()?.markers.filter(m => m.status === 'Normal').length   ?? 0);
  abnormalCount = computed(() => this.selected()?.markers.filter(m => m.status === 'Abnormal').length ?? 0);
  criticalCount = computed(() => this.selected()?.markers.filter(m => m.status === 'Critical').length ?? 0);

  // ── Lifecycle ─────────────────────────────────────────────
  ngOnInit(): void {
    this.loadHistory();
  }

  // ── History ───────────────────────────────────────────────
  loadHistory(): void {
    this.reportService.getAllRecords().subscribe({
      next:  recs => this.records.set(recs),
      error: err  => console.warn('Could not load history:', err.message)
    });
  }

  // ── File Upload ───────────────────────────────────────────
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file  = input.files?.[0];
    if (file) this.upload(file);
    input.value = ''; // reset input so same file can be re-selected
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(true);
  }

  onDragLeave(): void { this.dragOver.set(false); }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(false);
    const file = event.dataTransfer?.files[0];
    if (file) this.upload(file);
  }

  upload(file: File): void {
    this.clearMessages();
    this.uploading.set(true);

    this.reportService.uploadReport(file).subscribe({
      next: response => {
        this.uploading.set(false);
        if (response.success && response.record) {
          this.success.set(
            `"${response.record.reportType || 'Report'}" analysed — ` +
            `${response.record.markers.length} markers extracted.`
          );
          this.loadHistory();
          this.selected.set(response.record);
        } else {
          this.error.set(response.message || 'Analysis failed.');
        }
      },
      error: err => {
        this.uploading.set(false);
        this.error.set(err.message);
      }
    });
  }

  // ── Select Record (from timeline) ────────────────────────
  selectRecord(id: number): void {
    this.reportService.getRecord(id).subscribe({
      next:  rec => this.selected.set(rec),
      error: err => this.error.set(err.message)
    });
  }

  // ── Delete ────────────────────────────────────────────────
  deleteRecord(id: number): void {
    if (!confirm('Permanently delete this report?')) return;
    this.reportService.deleteRecord(id).subscribe({
      next: () => {
        if (this.selected()?.id === id) this.selected.set(null);
        this.loadHistory();
      },
      error: err => this.error.set(err.message)
    });
  }

  // ── Helpers ───────────────────────────────────────────────
  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  clearMessages(): void { this.error.set(null); this.success.set(null); }

  formatDate(dateStr: string | null): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  formatDateTime(dateStr: string): string {
    return new Date(dateStr).toLocaleString('en-IN', {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
    });
  }

  /** Returns Tailwind classes for value cell based on marker status */
  statusValueClass(status: string): string {
    if (status === 'Critical')  return 'text-red-600 font-bold';
    if (status === 'Abnormal')  return 'text-orange-500 font-semibold';
    return 'text-gray-800 font-medium';
  }
}
