export const IS_DEMO = import.meta.env.VITE_DEMO_MODE !== "false";
export const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "";
