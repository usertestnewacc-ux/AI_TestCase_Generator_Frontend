import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DocumentService } from '../../../core/services/document.service';
import { DocumentResponseDto } from '../../../core/models/document.models';

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="documents-container">
      <header class="section-header">
        <h2>Documents</h2>
        <p class="text-secondary">Upload project documents (PDF, DOCX, TXT) to generate context and extract test cases.</p>
      </header>

      <!-- Upload Zone -->
      <div class="glass-card upload-zone" 
           [class.dragging]="isDragging"
           (dragover)="onDragOver($event)"
           (dragleave)="onDragLeave($event)"
           (drop)="onDrop($event)"
           (click)="fileInput.click()">
        
        <input type="file" #fileInput style="display: none" 
               (change)="onFileSelected($event)" 
               accept=".pdf,.docx,.txt" />
        
        <div class="upload-icon">📤</div>
        <h3>Drag & Drop files here or click to upload</h3>
        <p class="text-secondary">Supported formats: PDF, DOCX, TXT (Max size: 10MB)</p>
        
        <div *ngIf="isUploading" class="upload-progress">
          <div class="progress-bar">
            <div class="progress" [style.width.%]="uploadPercent"></div>
          </div>
          <span>Uploading... {{ uploadPercent }}%</span>
        </div>
      </div>

      <div *ngIf="error" class="text-error mt-3 mb-3">{{ error }}</div>

      <!-- Documents List -->
      <div class="documents-list-section mt-4">
        <h3>Uploaded Documents</h3>
        
        <div *ngIf="isLoading" class="loading-list" aria-live="polite">
          <div class="glass-card skeleton-row" *ngFor="let item of [1,2,3]"></div>
        </div>

        <div *ngIf="!isLoading && documents.length === 0" class="empty-state glass-card">
          <p>No documents uploaded yet. Add some reference materials to get started.</p>
        </div>

        <div *ngIf="!isLoading && documents.length > 0" class="documents-grid">
          <div *ngFor="let doc of documents; trackBy: trackByDocumentId" class="glass-card document-item" [class.processed]="doc.isProcessed">
            <div class="doc-icon">
              {{ getFileIcon(doc.fileType) }}
            </div>
            
            <div class="doc-info">
              <h4 class="doc-name" [title]="doc.fileName">{{ doc.fileName }}</h4>
              <span class="doc-meta">
                {{ doc.fileType.toUpperCase() }} • {{ doc.uploadedAt | date:'short' }}
              </span>
              <div *ngIf="doc.isProcessed" class="doc-status success">
                ● Ready ({{ doc.totalChunks }} chunks)
              </div>
              <div *ngIf="!doc.isProcessed" class="doc-status pending">
                ● Unprocessed
              </div>
            </div>

            <div class="doc-actions">
              <!-- Process Action -->
              <button *ngIf="!doc.isProcessed" 
                      class="btn btn-primary btn-sm" 
                      [disabled]="processingIds.includes(doc.id)"
                      (click)="processDoc(doc.id)">
                {{ processingIds.includes(doc.id) ? 'Processing...' : 'Process' }}
              </button>
              
              <!-- Download Action -->
              <button class="icon-action-btn" (click)="downloadDoc(doc.id, doc.fileName)" title="Download">
                📥
              </button>
              
              <!-- Delete Action -->
              <button class="icon-action-btn delete" (click)="deleteDoc(doc.id)" title="Delete">
                🗑
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .documents-container {
      max-width: 1000px;
    }

    .section-header {
      margin-bottom: 2rem;
    }
    .section-header h2 {
      margin: 0 0 0.5rem;
      font-size: 1.75rem;
    }

    .upload-zone {
      border: 2px dashed var(--border-color);
      border-radius: 12px;
      padding: 3rem 2rem;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      background: #f8fafc;
    }
    .upload-zone:hover, .upload-zone.dragging {
      border-color: var(--accent-primary);
      background: #eff6ff;
    }

    .upload-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .upload-progress {
      margin-top: 1.5rem;
      max-width: 300px;
      margin-left: auto;
      margin-right: auto;
    }

    .progress-bar {
      height: 6px;
      background: #e2e8f0;
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 0.5rem;
    }
    .progress {
      height: 100%;
      background: var(--accent-primary);
      transition: width 0.3s ease;
    }

    .loading-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-top: 1rem;
    }

    .skeleton-row {
      height: 92px;
      border-radius: 12px;
      background: linear-gradient(90deg, rgba(148, 163, 184, 0.15), rgba(148, 163, 184, 0.35), rgba(148, 163, 184, 0.15));
      background-size: 200% 100%;
      animation: shimmer 1.2s infinite linear;
    }

    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    .documents-grid {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-top: 1rem;
    }

    .document-item {
      display: flex;
      align-items: center;
      padding: 1rem 1.5rem;
      transition: border-color 0.3s ease;
    }
    
    .document-item.processed {
      border-left: 4px solid var(--success);
    }

    .doc-icon {
      font-size: 2rem;
      margin-right: 1.5rem;
    }

    .doc-info {
      flex: 1;
      min-width: 0; /* needed for text-overflow to work in flex */
    }

    .doc-name {
      margin: 0 0 0.25rem;
      font-size: 1.05rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .doc-meta {
      font-size: 0.8rem;
      color: var(--text-secondary);
      display: block;
      margin-bottom: 0.25rem;
    }

    .doc-status {
      font-size: 0.8rem;
      font-weight: 500;
    }
    .doc-status.success { color: var(--success); }
    .doc-status.pending { color: var(--text-secondary); }

    .doc-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-left: 1.5rem;
    }

    .icon-action-btn {
      background: transparent;
      border: none;
      font-size: 1.2rem;
      cursor: pointer;
      color: var(--text-secondary);
      padding: 0.25rem;
      border-radius: 4px;
      transition: all 0.2s;
    }
    .icon-action-btn:hover {
      color: var(--text-primary);
      background: #f1f5f9;
    }
    .icon-action-btn.delete:hover {
      color: var(--error);
      background: #fee2e2;
    }

    .btn-sm {
      padding: 0.4rem 0.8rem;
      font-size: 0.85rem;
      border-radius: 6px;
    }

    .mt-4 { margin-top: 2rem; }
    .mt-3 { margin-top: 1rem; }
    .mb-3 { margin-bottom: 1rem; }
  `]
})
export class DocumentsComponent implements OnInit {
  projectId!: number;
  documents: DocumentResponseDto[] = [];
  isLoading = true;
  isDragging = false;
  isUploading = false;
  uploadPercent = 0;
  error = '';
  processingIds: number[] = [];

  constructor(
    private route: ActivatedRoute,
    private documentService: DocumentService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Get projectId from parent route parameter
    this.route.parent?.paramMap.subscribe((params: any) => {
      const idStr = params.get('id');
      if (idStr) {
        this.projectId = parseInt(idStr, 10);
        this.loadDocuments();
      }
    });
  }

  loadDocuments(): void {
    this.isLoading = true;
    this.cdr.markForCheck();

    this.documentService.getProjectDocuments(this.projectId).subscribe({
      next: (docs: DocumentResponseDto[]) => {
        this.documents = docs;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        console.error('Failed to load documents', err);
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  trackByDocumentId(index: number, document: DocumentResponseDto): number {
    return document.id;
  }

  getFileIcon(type: string): string {
    type = type.toLowerCase();
    if (type.includes('pdf')) return '📕';
    if (type.includes('docx') || type.includes('doc')) return '📘';
    return '📄';
  }

  // Drag and drop handlers
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.uploadFile(files[0]);
    }
  }

  onFileSelected(event: any): void {
    const files = event.target.files;
    if (files && files.length > 0) {
      this.uploadFile(files[0]);
    }
  }

  uploadFile(file: File): void {
    this.isUploading = true;
    this.uploadPercent = 0;
    this.error = '';

    // Dummy progress since HttpClient upload progress requires config
    const interval = setInterval(() => {
      if (this.uploadPercent < 90) {
        this.uploadPercent += 10;
      }
    }, 100);

    this.documentService.uploadDocument(this.projectId, file).subscribe({
      next: () => {
        clearInterval(interval);
        this.uploadPercent = 100;
        setTimeout(() => {
          this.isUploading = false;
          this.loadDocuments();
        }, 300);
      },
      error: (err: any) => {
        clearInterval(interval);
        this.isUploading = false;
        this.error = err || 'Upload failed.';
      }
    });
  }

  processDoc(id: number): void {
    this.processingIds.push(id);
    this.documentService.processDocument(id).subscribe({
      next: (res: any) => {
        this.processingIds = this.processingIds.filter(pid => pid !== id);
        if (res.success) {
          this.loadDocuments();
        } else {
          this.error = res.message || 'Processing failed.';
          this.cdr.markForCheck();
        }
      },
      error: (err: any) => {
        this.processingIds = this.processingIds.filter(pid => pid !== id);
        this.error = typeof err === 'string'
          ? err
          : err?.message || err?.Message || err?.error || 'Processing failed.';
        this.cdr.markForCheck();
      }
    });
  }

  downloadDoc(id: number, filename: string): void {
    this.documentService.downloadDocument(id).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err: any) => {
        this.error = 'Download failed.';
        console.error(err);
      }
    });
  }

  deleteDoc(id: number): void {
    if (confirm('Are you sure you want to delete this document?')) {
      this.documentService.deleteDocument(id).subscribe({
        next: () => this.loadDocuments(),
        error: (err: any) => {
          this.error = 'Delete failed.';
          console.error(err);
        }
      });
    }
  }
}
