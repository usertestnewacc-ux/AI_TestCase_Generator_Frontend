export interface ProjectResponseDto {
    id: number;
    name: string;
    description?: string;
    userId: number;
    totalDocuments: number;
    totalTestCases: number;
    totalChats: number;
    createdAt: string;
    updatedAt?: string;
}

export interface CreateProjectDto {
    name: string;
    description?: string;
}

export interface UpdateProjectDto {
    name: string;
    description?: string;
}
