export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

export const apiClient = async (endpoint: string, options: RequestInit = {}) => {   
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    const headers: HeadersInit = {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
    };

    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        if (response.status === 401 && typeof window !== "undefined") {
            localStorage.removeItem("token");
            window.location.href = "/login";
        }
        
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.errors || `Error: ${response.status}`);
    }

    // 🌟 FIX: Read as raw text first to safely inspect empty response bodies
    const responseText = await response.text();
    return responseText ? JSON.parse(responseText) : {};
};

export function getAbsoluteAssetUrl(relativeFilePath: string | null | undefined): string {
  if (!relativeFilePath) return "file.svg";
  
  if (relativeFilePath.startsWith("http://") || relativeFilePath.startsWith("https://")) {
    return relativeFilePath;
  }

  let cleanPath = relativeFilePath.replace(/\\/g, "/");
  cleanPath = cleanPath.replace(/^wwwroot\//i, "");
  
  if (cleanPath.startsWith("/")) {
    cleanPath = cleanPath.substring(1);
  }

  const cleanBaseUrl = API_BASE.replace(/\/api\/?$/, "");

  return cleanBaseUrl ? `${cleanBaseUrl}/${cleanPath}` : `/${cleanPath}`;
}