import type { FetchError } from "@/src/types/auth";

export const fetcher = async <T>(url: string): Promise<T> => {
  const res = await fetch(url);

  if (!res.ok) {
    const error: FetchError = new Error("An error occurred while fetching data");
    error.status = res.status;
    throw error;
  }

  return res.json() as Promise<T>;
};
