export interface TestCaseResponseDto {
    id: number;
    projectId: number;
    moduleName: string;
    title: string;
    description: string;
    preconditions: string;
    testSteps: string;
    expectedResult: string;
    testType: string;
    priority: string;
    isAiGenerated: boolean;
    createdAt: string;
    updatedAt?: string;
}

export interface GenerateTestCaseRequestDto {
    projectId: number;
    moduleName?: string;
    testType: string;
    numberOfTestCases: number;
    prompt?: string;
}

export interface UpdateTestCaseDto {
    moduleName: string;
    title: string;
    description: string;
    preconditions: string;
    testSteps: string;
    expectedResult: string;
    testType: string;
    priority: string;
}
