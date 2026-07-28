import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TestCaseResponseDto, GenerateTestCaseRequestDto, UpdateTestCaseDto } from '../models/test-case.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TestCaseService {
  private apiUrl = `${environment.apiUrl}/testcase`;

  constructor(private http: HttpClient) { }

  generateTestCases(data: GenerateTestCaseRequestDto): Observable<TestCaseResponseDto[]> {
    return this.http.post<TestCaseResponseDto[]>(`${this.apiUrl}/generate`, data);
  }

  getProjectTestCases(projectId: number): Observable<TestCaseResponseDto[]> {
    return this.http.get<TestCaseResponseDto[]>(`${this.apiUrl}/project/${projectId}`);
  }

  getTestCaseById(id: number): Observable<TestCaseResponseDto> {
    return this.http.get<TestCaseResponseDto>(`${this.apiUrl}/${id}`);
  }

  updateTestCase(id: number, data: UpdateTestCaseDto): Observable<TestCaseResponseDto> {
    return this.http.put<TestCaseResponseDto>(`${this.apiUrl}/${id}`, data);
  }

  deleteTestCase(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  searchTestCases(projectId: number, keyword: string): Observable<TestCaseResponseDto[]> {
    const params = new HttpParams()
      .set('projectId', projectId.toString())
      .set('keyword', keyword);
    return this.http.get<TestCaseResponseDto[]>(`${this.apiUrl}/search`, { params });
  }

  filterTestCases(projectId: number, priority?: string, testType?: string): Observable<TestCaseResponseDto[]> {
    let params = new HttpParams().set('projectId', projectId.toString());
    if (priority) params = params.set('priority', priority);
    if (testType) params = params.set('testType', testType);
    return this.http.get<TestCaseResponseDto[]>(`${this.apiUrl}/filter`, { params });
  }
}
