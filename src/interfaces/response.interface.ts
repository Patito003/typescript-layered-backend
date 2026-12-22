// src/interfaces/response.interface.ts
export interface SuccessResponse<T> {
  status: "success";
  message?: string;
  data: T;
}

export interface ErrorResponse {
  status: "error" | "validation_error";
  message: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}