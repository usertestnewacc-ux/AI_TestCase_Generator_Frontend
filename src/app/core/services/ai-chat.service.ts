import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AIChatRequestDto, AIChatResponseDto, ChatHistoryDto } from '../models/ai-chat.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AIChatService {
  private apiUrl = `${environment.apiUrl}/aichat`;

  constructor(private http: HttpClient) { }

  askQuestion(data: AIChatRequestDto): Observable<AIChatResponseDto> {
    return this.http.post<AIChatResponseDto>(`${this.apiUrl}/ask`, data);
  }

  getChatHistory(projectId: number): Observable<ChatHistoryDto[]> {
    return this.http.get<ChatHistoryDto[]>(`${this.apiUrl}/history/${projectId}`);
  }

  deleteChatHistory(projectId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/history/${projectId}`);
  }

  regenerateResponse(data: AIChatRequestDto): Observable<AIChatResponseDto> {
    return this.http.post<AIChatResponseDto>(`${this.apiUrl}/regenerate`, data);
  }
}
