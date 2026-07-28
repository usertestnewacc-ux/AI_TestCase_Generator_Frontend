import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ProjectWorkspaceComponent } from './features/project-workspace/project-workspace.component';
import { DocumentsComponent } from './features/project-workspace/documents/documents.component';
import { TestCasesComponent } from './features/project-workspace/test-cases/test-cases.component';
import { AIChatComponent } from './features/project-workspace/ai-chat/ai-chat.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { 
    path: 'project/:id', 
    component: ProjectWorkspaceComponent, 
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'documents', pathMatch: 'full' },
      { path: 'documents', component: DocumentsComponent },
      { path: 'test-cases', component: TestCasesComponent },
      { path: 'ai-chat', component: AIChatComponent }
    ]
  },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: 'auth/login' },
];
