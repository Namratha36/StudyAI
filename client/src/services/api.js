
const API_BASE_URL = "http://localhost:5000/api";

// Reusable API client
export const apiClient = async (endpoint, options = {}) => {
    try {
        // Get authentication token
        const token = localStorage.getItem("token");

        // Configure request
        const config = {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers
            }
        };

        // Send API request
        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            config
        );

        // Parse JSON response
        const data = await response.json();

        // Handle HTTP errors
        if (!response.ok) {
            throw new Error(
                data.message || `HTTP Error: ${response.status}`
            );
        }

        return data;

    } catch (error) {
        console.error("API Error:", error.message);
        throw error;
    }
};
