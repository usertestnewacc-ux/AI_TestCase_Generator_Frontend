import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { TestCaseService } from '../../../core/services/test-case.service';
import { ExportService } from '../../../core/services/export.service';
import { TestCaseResponseDto } from '../../../core/models/test-case.models';

@Component({
  selector: 'app-test-cases',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="test-cases-container">
      <header class="section-header">
        <div class="header-main">
          <h2>Test Cases</h2>
          <div class="header-actions">
            <button class="btn btn-secondary mr-2" (click)="export('excel')" [disabled]="testCases.length === 0">Export Excel</button>
            <button class="btn btn-secondary mr-2" (click)="export('pdf')" [disabled]="testCases.length === 0">Export PDF</button>
            <button class="btn btn-primary" (click)="openGenerateModal()">⚡ Generate Test Cases</button>
          </div>
        </div>
        <p class="text-secondary">View, filter, edit, and export AI-generated test cases.</p>
      </header>

      <!-- Search & Filters -->
      <div class="glass-card filters-section mb-4">
        <div class="search-box">
          <input type="text" class="form-control" placeholder="Search by title, precondition, expected result..."
                 [(ngModel)]="searchKeyword" (input)="search()" [ngModelOptions]="{standalone: true}" />
        </div>
        <div class="filter-controls">
          <div class="form-group mb-0">
            <select class="form-control" [(ngModel)]="filterPriority" (change)="filter()" [ngModelOptions]="{standalone: true}">
              <option value="">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div class="form-group mb-0">
            <select class="form-control" [(ngModel)]="filterType" (change)="filter()" [ngModelOptions]="{standalone: true}">
              <option value="">All Types</option>
              <option value="Positive">Positive</option>
              <option value="Negative">Negative</option>
              <option value="Edge">Edge</option>
              <option value="Regression">Regression</option>
            </select>
          </div>
          <button class="btn btn-secondary" (click)="resetFilters()">Clear Filters</button>
        </div>
      </div>

      <div *ngIf="error" class="text-error mb-3">{{ error }}</div>

      <!-- Test Cases Grid -->
      <div *ngIf="isLoading" class="loading-list" aria-live="polite">
        <div class="glass-card skeleton-row" *ngFor="let item of [1,2,3]"></div>
      </div>

      <div *ngIf="!isLoading && testCases.length === 0" class="empty-state glass-card">
        <p>No test cases found. Generate some using AI to begin.</p>
      </div>

      <div *ngIf="!isLoading && testCases.length > 0" class="test-cases-list">
        <div *ngFor="let tc of testCases; trackBy: trackByTestCaseId" class="glass-card test-case-item">
          <div class="tc-header">
            <div class="tc-title-group">
              <span class="badge" [class]="tc.priority.toLowerCase()">{{ tc.priority }}</span>
              <span class="badge type">{{ tc.testType }}</span>
              <span class="module-name">[{{ tc.moduleName || 'General' }}]</span>
              <h4>{{ tc.title }}</h4>
            </div>
            <div class="tc-actions">
              <button class="icon-action-btn" (click)="openEditModal(tc)" title="Edit">✎</button>
              <button class="icon-action-btn delete" (click)="deleteTestCase(tc.id)" title="Delete">🗑</button>
            </div>
          </div>

          <p class="tc-desc">{{ tc.description }}</p>

          <div class="tc-details">
            <div class="detail-section" *ngIf="tc.preconditions">
              <strong>Preconditions:</strong>
              <p>{{ tc.preconditions }}</p>
            </div>
            <div class="detail-section">
              <strong>Steps:</strong>
              <p class="pre-wrap">{{ tc.testSteps }}</p>
            </div>
            <div class="detail-section">
              <strong>Expected Result:</strong>
              <p>{{ tc.expectedResult }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Generate Test Cases Modal -->
    <div class="modal-backdrop" *ngIf="isGenerateModalOpen">
      <div class="modal glass-card">
        <h3 class="modal-title">⚡ Generate AI Test Cases</h3>
        
        <form [formGroup]="generateForm" (ngSubmit)="submitGenerate()">
          <div class="form-group">
            <label>Module/Feature Name (Optional)</label>
            <input type="text" class="form-control" formControlName="moduleName" placeholder="e.g. Login, Authentication, Checkout" />
          </div>

          <div class="form-group">
            <label>Test Type</label>
            <select class="form-control" formControlName="testType">
              <option value="All">All Types</option>
              <option value="Positive">Positive Only</option>
              <option value="Negative">Negative Only</option>
              <option value="Edge">Edge Cases Only</option>
              <option value="Regression">Regression</option>
            </select>
          </div>

          <div class="form-group">
            <label>Number of Test Cases (1-50)</label>
            <input type="number" class="form-control" formControlName="numberOfTestCases" min="1" max="50" />
            <div *ngIf="generateForm.get('numberOfTestCases')?.invalid && generateForm.get('numberOfTestCases')?.touched" class="text-error">
              Must be between 1 and 50
            </div>
          </div>

          <div class="form-group">
            <label>Additional Instructions (Optional)</label>
            <textarea class="form-control" formControlName="prompt" rows="3" placeholder="Explain any specific flows, parameters, or edge cases to focus on..."></textarea>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary" [disabled]="generateForm.invalid || isGenerating">
              {{ isGenerating ? 'Generating via AI...' : 'Generate' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Edit Test Case Modal -->
    <div class="modal-backdrop" *ngIf="isEditModalOpen">
      <div class="modal glass-card edit-modal">
        <h3 class="modal-title">Edit Test Case</h3>
        
        <form [formGroup]="editForm" (ngSubmit)="submitEdit()">
          <div class="form-group">
            <label>Title</label>
            <input type="text" class="form-control" formControlName="title" />
          </div>

          <div class="form-row">
            <div class="form-group flex-1">
              <label>Module</label>
              <input type="text" class="form-control" formControlName="moduleName" />
            </div>
            <div class="form-group flex-1">
              <label>Type</label>
              <select class="form-control" formControlName="testType">
                <option value="Positive">Positive</option>
                <option value="Negative">Negative</option>
                <option value="Edge">Edge</option>
                <option value="Regression">Regression</option>
              </select>
            </div>
            <div class="form-group flex-1">
              <label>Priority</label>
              <select class="form-control" formControlName="priority">
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Description</label>
            <textarea class="form-control" formControlName="description" rows="2"></textarea>
          </div>

          <div class="form-group">
            <label>Preconditions</label>
            <textarea class="form-control" formControlName="preconditions" rows="2"></textarea>
          </div>

          <div class="form-group">
            <label>Steps</label>
            <textarea class="form-control" formControlName="testSteps" rows="4"></textarea>
          </div>

          <div class="form-group">
            <label>Expected Result</label>
            <textarea class="form-control" formControlName="expectedResult" rows="2"></textarea>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary" [disabled]="editForm.invalid || isSaving">
              {{ isSaving ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .test-cases-container {
      max-width: 1000px;
    }

    .section-header {
      margin-bottom: 2rem;
    }
    .header-main {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .header-main h2 {
      margin: 0;
      font-size: 1.75rem;
    }
    .header-actions {
      display: flex;
    }

    .filters-section {
      display: flex;
      gap: 1rem;
      padding: 1.25rem;
      align-items: center;
      flex-wrap: wrap;
    }
    .search-box {
      flex: 1;
      min-width: 250px;
    }
    .filter-controls {
      display: flex;
      gap: 0.75rem;
    }

    .loading-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-top: 1rem;
    }

    .skeleton-row {
      height: 140px;
      border-radius: 12px;
      background: linear-gradient(90deg, rgba(148, 163, 184, 0.15), rgba(148, 163, 184, 0.35), rgba(148, 163, 184, 0.15));
      background-size: 200% 100%;
      animation: shimmer 1.2s infinite linear;
    }

    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    .test-cases-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .test-case-item {
      padding: 1.5rem;
    }

    .tc-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
      border-bottom: 1px solid var(--glass-border);
      padding-bottom: 0.75rem;
    }

    .tc-title-group {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .tc-title-group h4 {
      margin: 0;
      font-size: 1.15rem;
      flex-basis: 100%;
      margin-top: 0.5rem;
    }

    .tc-actions {
      display: flex;
      gap: 0.5rem;
      margin-left: 1rem;
    }

    .badge {
      padding: 0.25rem 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
      border-radius: 4px;
      text-transform: uppercase;
    }
    .badge.high { background: #fee2e2; color: #dc2626; border: 1px solid #fca5a5; }
    .badge.medium { background: #fef3c7; color: #d97706; border: 1px solid #fde68a; }
    .badge.low { background: #dbeafe; color: #2563eb; border: 1px solid #93c5fd; }
    .badge.type { background: #f1f5f9; color: var(--text-primary); border: 1px solid #cbd5e1; }
    .module-name {
      font-size: 0.85rem;
      color: var(--accent-primary);
      font-weight: 600;
    }

    .tc-desc {
      color: var(--text-secondary);
      font-size: 0.95rem;
      margin: 0 0 1rem;
    }

    .tc-details {
      display: grid;
      grid-template-columns: 1fr;
      gap: 0.75rem;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 1rem;
      border-radius: 8px;
    }
    
    .detail-section strong {
      font-size: 0.85rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      display: block;
      margin-bottom: 0.25rem;
    }
    .detail-section p {
      margin: 0;
      font-size: 0.95rem;
    }
    
    .pre-wrap {
      white-space: pre-wrap;
    }

    .icon-action-btn {
      background: transparent;
      border: none;
      font-size: 1.1rem;
      cursor: pointer;
      color: var(--text-secondary);
      padding: 0.25rem;
      transition: color 0.2s;
    }
    .icon-action-btn:hover { color: var(--text-primary); }
    .icon-action-btn.delete:hover { color: var(--error); }

    .form-row {
      display: flex;
      gap: 1rem;
    }
    .flex-1 { flex: 1; }

    .edit-modal {
      max-width: 650px;
    }

    /* Modal Backdrop and transitions styling in styles.css */
    .modal-backdrop {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(15, 23, 42, 0.4);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    .modal {
      width: 100%;
      margin: 1rem;
    }
    .modal-title {
      margin: 0 0 1.5rem;
      font-size: 1.5rem;
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      margin-top: 2rem;
    }

    .mr-2 { margin-right: 0.5rem; }
    .mb-0 { margin-bottom: 0; }
  `]
})
export class TestCasesComponent implements OnInit {
  projectId!: number;
  testCases: TestCaseResponseDto[] = [];
  isLoading = true;
  error = '';

  // Filter & Search State
  searchKeyword = '';
  filterPriority = '';
  filterType = '';

  // Modal State
  isGenerateModalOpen = false;
  isEditModalOpen = false;
  isGenerating = false;
  isSaving = false;
  editingTestCaseId: number | null = null;

  generateForm!: FormGroup;
  editForm!: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private testCaseService: TestCaseService,
    private exportService: ExportService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.initForms();
  }

  ngOnInit(): void {
    this.route.parent?.paramMap.subscribe((params: any) => {
      const idStr = params.get('id');
      if (idStr) {
        this.projectId = parseInt(idStr, 10);
        this.loadTestCases();
      }
    });
  }

  initForms() {
    this.generateForm = this.fb.group({
      moduleName: [''],
      testType: ['All', Validators.required],
      numberOfTestCases: [10, [Validators.required, Validators.min(1), Validators.max(50)]],
      prompt: ['']
    });

    this.editForm = this.fb.group({
      title: ['', Validators.required],
      moduleName: [''],
      testType: ['Positive', Validators.required],
      priority: ['Medium', Validators.required],
      description: ['', Validators.required],
      preconditions: [''],
      testSteps: ['', Validators.required],
      expectedResult: ['', Validators.required]
    });
  }

  loadTestCases(): void {
    this.isLoading = true;
    this.cdr.markForCheck();

    this.testCaseService.getProjectTestCases(this.projectId)
      .pipe(finalize(() => {
        this.isLoading = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: (cases: TestCaseResponseDto[]) => {
          this.testCases = cases;
        },
        error: (err: any) => {
          console.error('Failed to load test cases', err);
        }
      });
  }

  trackByTestCaseId(index: number, testCase: TestCaseResponseDto): number {
    return testCase.id;
  }

  search(): void {
    if (!this.searchKeyword.trim()) {
      this.loadTestCases();
      return;
    }

    this.isLoading = true;
    this.cdr.markForCheck();

    this.testCaseService.searchTestCases(this.projectId, this.searchKeyword)
      .pipe(finalize(() => {
        this.isLoading = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: (cases: TestCaseResponseDto[]) => {
          this.testCases = cases;
        },
        error: (err: any) => {
          console.error('Failed to search test cases', err);
        }
      });
  }

  filter(): void {
    if (!this.filterPriority && !this.filterType) {
      this.loadTestCases();
      return;
    }

    this.isLoading = true;
    this.cdr.markForCheck();

    this.testCaseService.filterTestCases(this.projectId, this.filterPriority, this.filterType)
      .pipe(finalize(() => {
        this.isLoading = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: (cases: TestCaseResponseDto[]) => {
          this.testCases = cases;
        },
        error: (err: any) => {
          console.error('Failed to filter test cases', err);
        }
      });
  }

  resetFilters(): void {
    this.searchKeyword = '';
    this.filterPriority = '';
    this.filterType = '';
    this.loadTestCases();
  }

  openGenerateModal(): void {
    this.generateForm.reset({
      moduleName: '',
      testType: 'All',
      numberOfTestCases: 10,
      prompt: ''
    });
    this.isGenerateModalOpen = true;
  }

  openEditModal(tc: TestCaseResponseDto): void {
    this.editingTestCaseId = tc.id;
    this.editForm.patchValue({
      title: tc.title,
      moduleName: tc.moduleName,
      testType: tc.testType,
      priority: tc.priority,
      description: tc.description,
      preconditions: tc.preconditions,
      testSteps: tc.testSteps,
      expectedResult: tc.expectedResult
    });
    this.isEditModalOpen = true;
  }

  closeModal(): void {
    this.isGenerateModalOpen = false;
    this.isEditModalOpen = false;
    this.editingTestCaseId = null;
  }

  submitGenerate(): void {
    if (this.generateForm.invalid) return;

    this.isGenerating = true;
    this.error = '';
    
    const requestData = {
      projectId: this.projectId,
      ...this.generateForm.value
    };

    this.testCaseService.generateTestCases(requestData).subscribe({
      next: () => {
        this.isGenerating = false;
        this.closeModal();
        this.loadTestCases();
      },
      error: (err: any) => {
        this.isGenerating = false;
        this.error = err || 'Failed to generate test cases via AI.';
      }
    });
  }

  submitEdit(): void {
    if (this.editForm.invalid || !this.editingTestCaseId) return;

    this.isSaving = true;
    this.testCaseService.updateTestCase(this.editingTestCaseId, this.editForm.value).subscribe({
      next: () => {
        this.isSaving = false;
        this.closeModal();
        this.loadTestCases();
      },
      error: (err: any) => {
        this.isSaving = false;
        this.error = err || 'Failed to update test case.';
      }
    });
  }

  deleteTestCase(id: number): void {
    if (confirm('Are you sure you want to delete this test case?')) {
      this.testCaseService.deleteTestCase(id).subscribe({
        next: () => this.loadTestCases(),
        error: (err: any) => console.error(err)
      });
    }
  }

  export(type: 'excel' | 'pdf'): void {
    const exportMethod = type === 'excel' ? 
      this.exportService.exportExcel(this.projectId) : 
      this.exportService.exportPdf(this.projectId);

    exportMethod.subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Project_${this.projectId}_TestCases.${type === 'excel' ? 'xlsx' : 'pdf'}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err: any) => console.error('Export failed', err)
    });
  }
}
