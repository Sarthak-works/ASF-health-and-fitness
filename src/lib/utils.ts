import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Lives here (not lib/blogs) so UI can format dates without importing Firebase.
export const formatBlogDate = (ts?: { seconds: number }) =>
  ts
    ? new Date(ts.seconds * 1000).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";
