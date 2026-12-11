import axios from "axios";

export const apiClient = axios.create({
    baseURL: "/api",
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.response.use(
    (res) => res.data,
    (err) => {
        const errorMessage =
            err.response?.data?.message ||
            err.response?.data?.error?.message ||
            (typeof err.response?.data?.error === "string" ? err.response?.data?.error : null) ||
            err.message ||
            "Request failed";

        return Promise.reject({
            status: err.response?.status,
            message: errorMessage,
            details: err.response?.data?.error?.details || err.response?.data?.details,
            original: err,
        });
    }
);

