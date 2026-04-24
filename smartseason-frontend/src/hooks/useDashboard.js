import { useState, useEffect } from "react";
import { dashboardAPI } from "../api/dashboard";

export function useDashboard() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await dashboardAPI.summary();
        setData(response.data);
      } catch (err) {
        setError(err.message || "Failed to load dashboard");
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  return { data, isLoading, error };
}
