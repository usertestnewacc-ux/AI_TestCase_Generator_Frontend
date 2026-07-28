import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DocumentResponseDto, ProcessDocumentResponseDto } from '../models/document.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  private apiUrl = `${environment.apiUrl}/document`;

  constructor(private http: HttpClient) { }

  uploadDocument(projectId: number, file: File): Observable<DocumentResponseDto> {
    const formData = new FormData();
    formData.append('ProjectId', projectId.toString());
    formData.append('File', file);
    return this.http.post<DocumentResponseDto>(`${this.apiUrl}/upload`, formData);
  }

  getProjectDocuments(projectId: number): Observable<DocumentResponseDto[]> {
    return this.http.get<DocumentResponseDto[]>(`${this.apiUrl}/project/${projectId}`);
  }

  getDocumentById(id: number): Observable<DocumentResponseDto> {
    return this.http.get<DocumentResponseDto>(`${this.apiUrl}/${id}`);
  }

  downloadDocument(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/download/${id}`, { responseType: 'blob' });
  }

  deleteDocument(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  processDocument(id: number): Observable<ProcessDocumentResponseDto> {
    return this.http.post<ProcessDocumentResponseDto>(`${this.apiUrl}/process/${id}`, {});
  }
}
