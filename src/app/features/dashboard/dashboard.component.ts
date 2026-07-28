import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProjectService } from '../../core/services/project.service';
import { ProjectResponseDto } from '../../core/models/project.models';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dashboard-layout">
      <!-- Navbar -->
      <nav class="navbar glass-card">
        <div class="navbar-brand">AI Test Case Generator</div>
        <div class="navbar-actions">
          <button class="btn btn-primary" (click)="openCreateModal()">+ New Project</button>
          <button class="btn btn-secondary" (click)="logout()">Logout</button>
        </div>
      </nav>

      <!-- Main Content -->
      <main class="dashboard-content">
        <div class="projects-header">
          <h2>Your Projects</h2>
          <p class="text-secondary">Manage and organize your test cases by project.</p>
        </div>

        <div *ngIf="isLoading" class="loading-grid" aria-live="polite">
          <div class="glass-card skeleton-card" *ngFor="let item of [1,2,3]"></div>
        </div>

        <div *ngIf="!isLoading && projects.length === 0" class="empty-state glass-card">
          <h3>No Projects Found</h3>
          <p>You haven't created any projects yet. Click the button below to get started.</p>
          <button class="btn btn-primary" (click)="openCreateModal()">Create Project</button>
        </div>

        <div *ngIf="!isLoading && projects.length > 0" class="projects-grid">
          <div *ngFor="let project of projects; trackBy: trackByProjectId" class="glass-card project-card">
            <div class="project-card-header">
              <h3>{{ project.name }}</h3>
              <div class="project-actions">
                <button class="icon-btn edit-btn" (click)="openEditModal(project)" title="Edit">✎</button>
                <button class="icon-btn delete-btn" (click)="deleteProject(project.id)" title="Delete">🗑</button>
              </div>
            </div>
            
            <p class="project-desc">{{ project.description || 'No description provided.' }}</p>
            
            <div class="project-stats">
              <div class="stat">
                <span class="stat-val">{{ project.totalDocuments }}</span>
                <span class="stat-label">Docs</span>
              </div>
              <div class="stat">
                <span class="stat-val">{{ project.totalTestCases }}</span>
                <span class="stat-label">Tests</span>
              </div>
              <div class="stat">
                <span class="stat-val">{{ project.totalChats }}</span>
                <span class="stat-label">Chats</span>
              </div>
            </div>

            <button class="btn btn-secondary btn-block mt-3" [routerLink]="['/project', project.id]">
              Open Workspace
            </button>
          </div>
        </div>
      </main>
    </div>

    <!-- Project Modal (Create/Edit) -->
    <div class="modal-backdrop" *ngIf="isModalOpen">
      <div class="modal glass-card">
        <h3 class="modal-title">{{ isEditing ? 'Edit Project' : 'Create New Project' }}</h3>
        
        <form [formGroup]="projectForm" (ngSubmit)="submitProject()">
          <div class="form-group">
            <label>Project Name</label>
            <input type="text" class="form-control" formControlName="name" placeholder="e.g. E-Commerce App" />
            <div *ngIf="projectForm.get('name')?.touched && projectForm.get('name')?.invalid" class="text-error">
              Project name is required
            </div>
          </div>
          
          <div class="form-group">
            <label>Description (Optional)</label>
            <textarea class="form-control" formControlName="description" rows="3" placeholder="Briefly describe the project..."></textarea>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary" [disabled]="projectForm.invalid || isSaving">
              {{ isSaving ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-layout {
      min-height: 100vh;
      background: var(--bg-primary);
    }

    .navbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 2rem;
      border-radius: 0;
      border-left: none;
      border-right: none;
      border-top: none;
      margin-bottom: 2rem;
    }

    .navbar-brand {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--accent-primary);
    }

    .dashboard-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem 3rem;
    }

    .projects-header {
      margin-bottom: 2rem;
    }
    .projects-header h2 {
      margin: 0 0 0.5rem;
      font-size: 2rem;
    }

    .loading-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.5rem;
    }

    .skeleton-card {
      min-height: 250px;
      background: linear-gradient(90deg, rgba(148, 163, 184, 0.15), rgba(148, 163, 184, 0.35), rgba(148, 163, 184, 0.15));
      background-size: 200% 100%;
      animation: shimmer 1.2s infinite linear;
      border-radius: 12px;
    }

    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
    }
    .empty-state h3 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
    }

    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.5rem;
    }

    .project-card {
      display: flex;
      flex-direction: column;
      padding: 1.5rem;
    }

    .project-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }
    .project-card-header h3 {
      margin: 0;
      font-size: 1.25rem;
      word-break: break-word;
    }

    .icon-btn {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      font-size: 1.1rem;
      padding: 0.25rem;
      transition: color 0.2s;
    }
    .icon-btn.edit-btn:hover { color: var(--accent-primary); }
    .icon-btn.delete-btn:hover { color: var(--error); }
    .project-actions {
      display: flex;
      gap: 0.5rem;
    }

    .project-desc {
      color: var(--text-secondary);
      font-size: 0.9rem;
      flex-grow: 1;
      margin: 0 0 1.5rem;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .project-stats {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.5rem;
      padding: 0.75rem;
      background: #f1f5f9;
      border: 1px solid var(--glass-border);
      border-radius: 8px;
    }
    .stat {
      flex: 1;
      text-align: center;
    }
    .stat-val {
      display: block;
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .stat-label {
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .mt-3 { margin-top: 1rem; }

    /* Modal Styles */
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
      max-width: 500px;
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
  `]
})
export class DashboardComponent implements OnInit {
  projects: ProjectResponseDto[] = [];
  isLoading = true;

  // Modal State
  isModalOpen = false;
  isEditing = false;
  currentProjectId: number | null = null;
  projectForm: FormGroup;
  isSaving = false;

  constructor(
    private projectService: ProjectService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private router: Router
  ) {
    this.projectForm = this.fb.group({
      name: ['', Validators.required],
      description: ['']
    });
  }

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.isLoading = true;
    this.cdr.markForCheck();

    this.projectService.getAllProjects().subscribe({
      next: (data: ProjectResponseDto[]) => {
        this.projects = data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        console.error('Failed to load projects', err);
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  trackByProjectId(index: number, project: ProjectResponseDto): number {
    return project.id;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/auth/login');
  }

  openCreateModal(): void {
    this.isEditing = false;
    this.currentProjectId = null;
    this.projectForm.reset();
    this.isModalOpen = true;
  }

  openEditModal(project: ProjectResponseDto): void {
    this.isEditing = true;
    this.currentProjectId = project.id;
    this.projectForm.patchValue({
      name: project.name,
      description: project.description
    });
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  submitProject(): void {
    if (this.projectForm.invalid) return;

    this.isSaving = true;
    const formValue = this.projectForm.value;

    if (this.isEditing && this.currentProjectId) {
      this.projectService.updateProject(this.currentProjectId, formValue).subscribe({
        next: () => {
          this.loadProjects();
          this.closeModal();
          this.isSaving = false;
        },
        error: () => this.isSaving = false
      });
    } else {
      this.projectService.createProject(formValue).subscribe({
        next: () => {
          this.loadProjects();
          this.closeModal();
          this.isSaving = false;
        },
        error: () => this.isSaving = false
      });
    }
  }

  deleteProject(id: number): void {
    if (confirm('Are you sure you want to delete this project? All associated data will be lost.')) {
      this.projectService.deleteProject(id).subscribe({
        next: () => this.loadProjects(),
        error: (err: any) => console.error('Failed to delete', err)
      });
    }
  }
}
