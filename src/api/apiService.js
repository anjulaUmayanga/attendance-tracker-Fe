import axios from "axios";
import showToast from "../utils/toast";

// Use a default base URL if environment variable is not set
const BASE_URL = import.meta.env.VITE_BACK_END_BASE_URL || "http://localhost:8000";

const apiServiceInstance = axios.create({
    baseURL: `${BASE_URL}/api`,
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
});

// Request interceptor for adding authorization headers
apiServiceInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("jwt_token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for handling responses and errors
apiServiceInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            if (error.response.status === 401) {
                console.error("Unauthorized. You cannot make this request");
                // Clear invalid token
                localStorage.removeItem("jwt_token");
                localStorage.removeItem("user_id");
                localStorage.removeItem("user_email");
                localStorage.removeItem("userType");
                // Redirect to login or handle unauthorized
                window.location.href = "/";
            }
        } else if (error.request) {
            console.error("Network error. Please try again later.");
            showToast("error", "Network error. Please try again later.");
        } else {
            console.error("An unexpected error occurred:", error.message);
            // showToast("error", error.message);
        }

        return Promise.reject(error);
    }
);

const apiService = {
    get: (url, params = {}) => apiServiceInstance.get(url, { params }),
    post: (url, data = {}, config = {}) => apiServiceInstance.post(url, data, config),
    put: (url, data = {}, config = {}) => apiServiceInstance.put(url, data, config),
    patch: (url, data = {}, config = {}) => apiServiceInstance.patch(url, data, config),
    delete: (url, config = {}) => apiServiceInstance.delete(url, config),
};

export default apiService;
