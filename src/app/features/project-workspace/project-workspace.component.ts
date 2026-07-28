import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';
import { ProjectResponseDto } from '../../core/models/project.models';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-project-workspace',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="workspace-layout">
      <!-- Sidebar -->
      <aside class="sidebar glass-card">
        <div class="sidebar-header">
          <div class="sidebar-top-row">
            <a routerLink="/dashboard" class="back-link">← Dashboard</a>
            <button class="logout-link" (click)="logout()">Logout</button>
          </div>
          <h2 class="project-title" *ngIf="project">{{ project.name }}</h2>
          <div class="skeleton-text" *ngIf="!project"></div>
        </div>

        <nav class="sidebar-nav">
          <a [routerLink]="['/project', projectId, 'documents']" routerLinkActive="active" class="nav-item">
            <span class="icon">📄</span> Documents
          </a>
          <a [routerLink]="['/project', projectId, 'test-cases']" routerLinkActive="active" class="nav-item">
            <span class="icon">✅</span> Test Cases
          </a>
          <a [routerLink]="['/project', projectId, 'ai-chat']" routerLinkActive="active" class="nav-item">
            <span class="icon">🤖</span> AI Assistant
          </a>
        </nav>
      </aside>

      <!-- Main Workspace Area -->
      <main class="workspace-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .workspace-layout {
      display: flex;
      min-height: 100vh;
      background: var(--bg-primary);
    }
    
    .sidebar {
      width: 280px;
      border-radius: 0;
      border-top: none;
      border-bottom: none;
      border-left: none;
      padding: 1.5rem 0;
      display: flex;
      flex-direction: column;
    }

    .sidebar-header {
      padding: 0 1.5rem 2rem;
      border-bottom: 1px solid var(--glass-border);
      margin-bottom: 1rem;
    }

    .sidebar-top-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .back-link {
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 0.9rem;
      display: inline-block;
      transition: color 0.2s;
    }
    .back-link:hover { color: var(--accent-primary); }

    .logout-link {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      font-size: 0.9rem;
      padding: 0;
    }
    .logout-link:hover { color: var(--error); }

    .project-title {
      margin: 0;
      font-size: 1.25rem;
      word-break: break-word;
      color: var(--text-primary);
    }

    .sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      padding: 0 1rem;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.75rem 1rem;
      border-radius: 8px;
      color: var(--text-secondary);
      text-decoration: none;
      font-weight: 500;
      transition: all 0.2s ease;
    }
    
    .nav-item:hover {
      background: #f1f5f9;
      color: var(--text-primary);
    }
    
    .nav-item.active {
      background: #eff6ff;
      color: var(--accent-primary);
      border-left: 3px solid var(--accent-primary);
      font-weight: 600;
    }

    .workspace-content {
      flex: 1;
      padding: 2rem;
      overflow-y: auto;
      height: 100vh;
      box-sizing: border-box;
    }

    .skeleton-text {
      height: 24px;
      background: #e2e8f0;
      border-radius: 4px;
      animation: pulse 1.5s infinite ease-in-out;
    }

    @keyframes pulse {
      0% { opacity: 0.6; }
      50% { opacity: 1; }
      100% { opacity: 0.6; }
    }
  `]
})
export class ProjectWorkspaceComponent implements OnInit {
  projectId!: number;
  project: ProjectResponseDto | null = null;

  constructor(
    private route: ActivatedRoute,
    private projectService: ProjectService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params: any) => {
      const idStr = params.get('id');
      if (idStr) {
        this.projectId = parseInt(idStr, 10);
        this.loadProjectDetails();
      }
    });
  }

  loadProjectDetails() {
    this.projectService.getProjectById(this.projectId).subscribe({
      next: (proj: ProjectResponseDto) => {
        this.project = proj;
      },
      error: (err: any) => console.error('Failed to load project details', err)
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/auth/login');
  }
}
