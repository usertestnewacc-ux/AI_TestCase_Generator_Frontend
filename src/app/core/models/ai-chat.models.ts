export interface AIChatRequestDto {
    projectId: number;
    question: string;
}

export interface AIChatResponseDto {
    success: boolean;
    question: string;
    answer: string;
    model: string;
    retrievedChunks: number;
    responseTimeMs: number;
    createdAt: string;
}

export interface ChatHistoryDto {
    id: number;
    projectId: number;
    question: string;
    answer: string;
    createdAt: string;
}
