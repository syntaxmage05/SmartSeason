import { useState, useEffect } from "react";
import { fieldsAPI } from "../api/fields";

export function useFields(initialParams = {}) {
  const [fields, setFields] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [params, setParams] = useState(initialParams);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchFields = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fieldsAPI.list(params);

        if (!cancelled) {
          setFields(response.data.fields);
          setPagination(response.data.pagination);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to fetch fields");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchFields();

    return () => {
      cancelled = true;
    };
  }, [params, refreshKey]);

  const refetch = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return {
    fields,
    pagination,
    isLoading,
    error,
    params,
    setParams,
    refetch,
  };
}
