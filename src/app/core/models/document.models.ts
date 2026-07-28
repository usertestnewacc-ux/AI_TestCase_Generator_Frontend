export interface DocumentResponseDto {
    id: number;
    projectId: number;
    fileName: string;
    fileType: string;
    filePath: string;
    uploadedAt: string;
    totalChunks: number;
    isProcessed: boolean;
}

export interface ProcessDocumentResponseDto {
    success: boolean;
    message: string;
    totalChunks: number;
    processingTime: string;
}
