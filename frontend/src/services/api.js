import axios from "axios";

const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 300000, // 5 minutes for large file uploads
});

// Add response interceptor for error handling
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error("API Error:", error);
        if (error.response?.data?.detail) {
            error.message = error.response.data.detail;
        }
        return Promise.reject(error);
    }
);

export const clusteringAPI = {
    // Upload CSV file
    uploadFile: async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        return apiClient.post("/upload", formData, {
            timeout: 600000, // 10 minutes for large file uploads
        });
    },

    // Compute elbow method
    computeElbow: async (features, maxK = 10, standardize = true) => {
        return apiClient.post("/elbow", {
            features,
            max_k: maxK,
            standardize,
        });
    },

    // Run K-Means clustering
    runKMeans: async (params) => {
        return apiClient.post("/run", params);
    },

    // Encode categorical features
    encodeFeatures: async () => {
        return apiClient.post("/encode-features");
    },

    // Export clustered data
    exportData: async (format = "csv") => {
        return apiClient.post("/export", null, {
            params: { format },
            responseType: format === "csv" ? "blob" : "json",
        });
    },

    // Health check
    healthCheck: async () => {
        return apiClient.get("/health");
    },
};

export default apiClient;
