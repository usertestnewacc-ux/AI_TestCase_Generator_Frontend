import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProjectResponseDto, CreateProjectDto, UpdateProjectDto } from '../models/project.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private apiUrl = `${environment.apiUrl}/project`;

  constructor(private http: HttpClient) { }

  getAllProjects(): Observable<ProjectResponseDto[]> {
    return this.http.get<ProjectResponseDto[]>(this.apiUrl);
  }

  getProjectById(id: number): Observable<ProjectResponseDto> {
    return this.http.get<ProjectResponseDto>(`${this.apiUrl}/${id}`);
  }

  createProject(data: CreateProjectDto): Observable<ProjectResponseDto> {
    return this.http.post<ProjectResponseDto>(this.apiUrl, data);
  }

  updateProject(id: number, data: UpdateProjectDto): Observable<ProjectResponseDto> {
    return this.http.put<ProjectResponseDto>(`${this.apiUrl}/${id}`, data);
  }

  deleteProject(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
