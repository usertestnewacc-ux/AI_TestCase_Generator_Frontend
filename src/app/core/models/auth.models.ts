export interface LoginRequestDto {
    email: string;
    password: string;
}

export interface RegisterRequestDto {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
}

export interface AuthResponseDto {
    success: boolean;
    message: string;
    token: string;
    expiration: string;
    user?: UserProfileDto;
    refreshToken?: string;
}

export interface UserProfileDto {
    id: number;
    fullName: string;
    email: string;
    createdAt: string;
}
