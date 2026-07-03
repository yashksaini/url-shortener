import axios from "axios";

export type ApiResponse<T> = {
  data: T;
  message?: string;
  success?: boolean;
};

// We have to pass a axios promise to this function
export async function handleApi<T>(promise: Promise<{ data: T }>): Promise<T> {
  try {
    const res = await promise;
    return res.data;
  } catch (error: unknown) {
    let message = "Something went wrong";

    if (axios.isAxiosError(error)) {
      message = error.response?.data?.message || error.message || message;
    } else if (error instanceof Error) {
      message = error.message;
    }

    throw new Error(message, { cause: error });
  }
}
