import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AIChatService } from '../../../core/services/ai-chat.service';
import { ChatHistoryDto, AIChatResponseDto } from '../../../core/models/ai-chat.models';

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
  retrievedChunks?: number;
  responseTimeMs?: number;
  model?: string;
  isRegenerating?: boolean;
}

@Component({
  selector: 'app-ai-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="chat-container">
      <header class="section-header">
        <div class="header-main">
          <h2>AI Assistant</h2>
          <button class="btn btn-secondary btn-sm" (click)="clearHistory()" [disabled]="messages.length === 0">
            Clear Chat
          </button>
        </div>
        <p class="text-secondary">Ask questions about your uploaded documents to clarify requirements or generate test designs.</p>
      </header>

      <!-- Chat Messages Area -->
      <div class="chat-messages-wrapper glass-card">
        <div class="messages-list" #messagesContainer>
          <div *ngIf="messages.length === 0" class="chat-empty-state">
            <div class="bot-avatar">🤖</div>
            <h3>How can I help you today?</h3>
            <p class="text-secondary">Ask me to summarize requirements, identify edge cases, or check test coverage based on your uploaded files.</p>
          </div>

          <div *ngFor="let msg of messages; let i = index" class="message-bubble-wrapper" [class.user-msg]="msg.sender === 'user'">
            <div class="avatar">{{ msg.sender === 'user' ? '👤' : '🤖' }}</div>
            <div class="message-bubble">
              <p class="message-text">{{ msg.text }}</p>
              
              <!-- Metadata (For AI response) -->
              <div class="ai-meta" *ngIf="msg.sender === 'ai' && (msg.retrievedChunks !== undefined || msg.responseTimeMs)">
                <span class="meta-item" *ngIf="msg.model">Model: {{ msg.model }}</span>
                <span class="meta-item" *ngIf="msg.retrievedChunks !== undefined">Chunks: {{ msg.retrievedChunks }}</span>
                <span class="meta-item" *ngIf="msg.responseTimeMs">Time: {{ msg.responseTimeMs }}ms</span>
                <button class="regenerate-btn" *ngIf="i === messages.length - 1" (click)="regenerateLastResponse()" [disabled]="isLoading">
                  {{ msg.isRegenerating ? '🔄 Regenerating...' : '🔄 Regenerate' }}
                </button>
              </div>
            </div>
          </div>

          <!-- Loading response indicator -->
          <div class="message-bubble-wrapper" *ngIf="isLoading">
            <div class="avatar">🤖</div>
            <div class="message-bubble loading-bubble">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </div>
          </div>
        </div>

        <!-- Chat Input Area -->
        <div class="chat-input-area">
          <input type="text" class="form-control chat-input" 
                 placeholder="Ask a question about the project..." 
                 [(ngModel)]="userQuestion" 
                 (keyup.enter)="sendMessage()"
                 [disabled]="isLoading" />
          <button class="btn btn-primary send-btn" (click)="sendMessage()" [disabled]="isLoading || !userQuestion.trim()">
            Send
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chat-container {
      max-width: 900px;
      height: calc(100vh - 4rem);
      display: flex;
      flex-direction: column;
    }

    .section-header {
      margin-bottom: 1.5rem;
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

    .chat-messages-wrapper {
      flex: 1;
      display: flex;
      flex-direction: column;
      padding: 1.5rem;
      overflow: hidden;
      margin-bottom: 2rem;
    }

    .messages-list {
      flex: 1;
      overflow-y: auto;
      padding-right: 0.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .chat-empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      text-align: center;
      padding: 3rem;
    }
    .bot-avatar {
      font-size: 3rem;
      margin-bottom: 1rem;
    }
    .chat-empty-state h3 {
      font-size: 1.4rem;
      margin-bottom: 0.5rem;
    }

    .message-bubble-wrapper {
      display: flex;
      gap: 1rem;
      align-items: flex-start;
      max-width: 80%;
    }
    .message-bubble-wrapper.user-msg {
      align-self: flex-end;
      flex-direction: row-reverse;
    }

    .avatar {
      font-size: 1.5rem;
      background: #f1f5f9;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--glass-border);
      flex-shrink: 0;
    }

    .message-bubble {
      background: #ffffff;
      border: 1px solid var(--glass-border);
      border-radius: 12px;
      padding: 0.8rem 1.2rem;
    }
    .user-msg .message-bubble {
      background: #eff6ff;
      border-color: #bfdbfe;
    }

    .message-text {
      margin: 0;
      font-size: 0.95rem;
      line-height: 1.5;
      white-space: pre-wrap;
    }

    .ai-meta {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-top: 0.75rem;
      padding-top: 0.5rem;
      border-top: 1px solid #e2e8f0;
      font-size: 0.75rem;
      color: var(--text-secondary);
      flex-wrap: wrap;
    }
    .regenerate-btn {
      background: transparent;
      border: none;
      color: var(--accent-primary);
      font-size: 0.75rem;
      cursor: pointer;
      padding: 0;
      margin-left: auto;
      transition: color 0.2s;
    }
    .regenerate-btn:hover {
      color: #1d4ed8;
    }

    .chat-input-area {
      display: flex;
      gap: 0.75rem;
      padding-top: 1rem;
      border-top: 1px solid var(--glass-border);
    }
    .chat-input {
      flex: 1;
      background: #ffffff;
    }
    .send-btn {
      width: 100px;
    }

    /* Loading dots animation */
    .loading-bubble {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      padding: 1rem 1.5rem;
    }
    .dot {
      width: 8px;
      height: 8px;
      background-color: var(--text-secondary);
      border-radius: 50%;
      display: inline-block;
      animation: bounce 1.4s infinite ease-in-out both;
    }
    .dot:nth-child(1) { animation-delay: -0.32s; }
    .dot:nth-child(2) { animation-delay: -0.16s; }

    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0); }
      40% { transform: scale(1.0); }
    }

    .btn-sm {
      padding: 0.4rem 0.8rem;
      font-size: 0.85rem;
    }
  `]
})
export class AIChatComponent implements OnInit {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  projectId!: number;
  messages: ChatMessage[] = [];
  userQuestion = '';
  isLoading = false;

  constructor(
    private route: ActivatedRoute,
    private aiChatService: AIChatService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.parent?.paramMap.subscribe((params: any) => {
      const idStr = params.get('id');
      if (idStr) {
        this.projectId = parseInt(idStr, 10);
        this.loadChatHistory();
      }
    });
  }

  loadChatHistory(): void {
    this.isLoading = true;
    this.cdr.markForCheck();

    this.aiChatService.getChatHistory(this.projectId).subscribe({
      next: (history: ChatHistoryDto[]) => {
        this.messages = history.flatMap(item => [
          {
            sender: 'user',
            text: item.question,
            timestamp: new Date(item.createdAt)
          },
          {
            sender: 'ai',
            text: item.answer,
            timestamp: new Date(item.createdAt)
          }
        ]);
        this.isLoading = false;
        this.cdr.markForCheck();
        this.scheduleScrollToBottom();
      },
      error: (err: any) => {
        console.error('Failed to load history', err);
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  sendMessage(): void {
    if (!this.userQuestion.trim() || this.isLoading) return;

    const question = this.userQuestion.trim();
    this.userQuestion = '';

    this.messages = [
      ...this.messages,
      {
        sender: 'user',
        text: question,
        timestamp: new Date()
      }
    ];

    this.isLoading = true;
    this.cdr.markForCheck();

    this.aiChatService.askQuestion({
      projectId: this.projectId,
      question: question
    }).subscribe({
      next: (res: AIChatResponseDto) => {
        this.messages = [
          ...this.messages,
          {
            sender: 'ai',
            text: res.answer,
            timestamp: new Date(res.createdAt),
            retrievedChunks: res.retrievedChunks,
            responseTimeMs: res.responseTimeMs,
            model: res.model
          }
        ];
        this.isLoading = false;
        this.cdr.markForCheck();
        this.scheduleScrollToBottom();
      },
      error: (err: any) => {
        this.messages = [
          ...this.messages,
          {
            sender: 'ai',
            text: err || 'Sorry, I encountered an error while formulating the answer.',
            timestamp: new Date()
          }
        ];
        this.isLoading = false;
        this.cdr.markForCheck();
        this.scheduleScrollToBottom();
      }
    });
  }

  regenerateLastResponse(): void {
    // Find the last user question
    const userMessages = this.messages.filter(m => m.sender === 'user');
    if (userMessages.length === 0 || this.isLoading) return;

    const lastQuestion = userMessages[userMessages.length - 1].text;
    
    // Set status on the last AI bubble
    const lastAiMsg = this.messages[this.messages.length - 1];
    if (lastAiMsg.sender === 'ai') {
      lastAiMsg.isRegenerating = true;
    }

    this.isLoading = true;

    this.aiChatService.regenerateResponse({
      projectId: this.projectId,
      question: lastQuestion
    }).subscribe({
      next: (res: AIChatResponseDto) => {
        const updatedMessages = [...this.messages];
        if (updatedMessages.length > 0 && updatedMessages[updatedMessages.length - 1].sender === 'ai') {
          updatedMessages.pop();
        }
        this.messages = [
          ...updatedMessages,
          {
            sender: 'ai',
            text: res.answer,
            timestamp: new Date(res.createdAt),
            retrievedChunks: res.retrievedChunks,
            responseTimeMs: res.responseTimeMs,
            model: res.model
          }
        ];
        this.isLoading = false;
        this.cdr.markForCheck();
        this.scheduleScrollToBottom();
      },
      error: (err: any) => {
        this.isLoading = false;
        this.cdr.markForCheck();
        console.error(err);
      }
    });
  }

  clearHistory(): void {
    if (confirm('Are you sure you want to clear this project\'s chat history?')) {
      this.aiChatService.deleteChatHistory(this.projectId).subscribe({
        next: () => {
          this.messages = [];
        },
        error: (err: any) => console.error(err)
      });
    }
  }

  private scheduleScrollToBottom(): void {
    Promise.resolve().then(() => {
      try {
        this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
      } catch (err) {}
    });
  }
}
