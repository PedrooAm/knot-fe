const API_BASE = process.env.NEXT_PUBLIC_API_URL;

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
        if(response.status === 401 && typeof window !== "undefined") {
            localStorage.removeItem("token");
            window.location.href = "/login";
        }
        
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error: ${response.status}`);
    }

    return response.json();
};
