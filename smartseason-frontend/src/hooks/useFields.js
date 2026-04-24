import { useState, useEffect, useCallback } from "react";
import { fieldsAPI } from "../api/fields";

export function useFields(initialParams = {}) {
  const [fields, setFields] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [params, setParams] = useState(initialParams);

  const fetchFields = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fieldsAPI.list(params);
      setFields(response.data.fields);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err.message || "Failed to fetch fields");
    } finally {
      setIsLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchFields();
  }, [fetchFields]);

  return {
    fields,
    pagination,
    isLoading,
    error,
    params,
    setParams,
    refetch: fetchFields,
  };
}
