// src/components/ui/MultiSelect.jsx
import { useState, useEffect, useRef, useMemo } from "react";
import { usersAPI } from "../../api/users";
import Spinner from "./Spinner";

export default function MultiSelect({
  label,
  value = [],
  onChange,
  placeholder = "Select...",
  error,
  required,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [allAgents, setAllAgents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Fetch agents once on mount
  useEffect(() => {
    let cancelled = false;

    const fetchAgents = async () => {
      try {
        setIsLoading(true);
        const response = await usersAPI.getAgents();
        if (!cancelled) {
          setAllAgents(response.data.agents);
        }
      } catch (err) {
        console.error("Failed to load agents:", err);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchAgents();

    return () => {
      cancelled = true;
    };
  }, []);

  // Derived state - no effect needed
  const filteredAgents = useMemo(() => {
    if (!search.trim()) return allAgents;

    const query = search.toLowerCase();
    return allAgents.filter(
      (agent) =>
        agent.name.toLowerCase().includes(query) ||
        agent.email.toLowerCase().includes(query),
    );
  }, [search, allAgents]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleAgent = (agent) => {
    const isSelected = value.some((a) => a.id === agent.id);
    if (isSelected) {
      onChange(value.filter((a) => a.id !== agent.id));
    } else {
      onChange([...value, agent]);
    }
  };

  const removeAgent = (agentId, e) => {
    e.stopPropagation();
    onChange(value.filter((a) => a.id !== agentId));
  };

  const selectedIds = value.map((a) => a.id);

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label className="block text-sm font-medium text-text-primary mb-1.5">
          {label}
          {required && <span className="text-danger-500 ml-1">*</span>}
        </label>
      )}

      {/* Trigger */}
      <div
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
          }
        }}
        className={`min-h-[42px] w-full rounded-xl border px-3 py-2 cursor-pointer transition-all duration-200
          flex flex-wrap gap-1.5 items-center
          hover:border-brand-300
          ${isOpen ? "border-brand-500 ring-2 ring-brand-500/20" : "border-border-primary"}
          ${error ? "border-danger-300" : ""}
        `}
      >
        {/* Selected tags */}
        {value.map((agent) => (
          <span
            key={agent.id}
            className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-lg bg-brand-50 border border-brand-200 text-brand-700 text-xs font-medium"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded bg-brand-100 text-brand-600 text-[9px] font-bold">
              {agent.name.charAt(0)}
            </span>
            {agent.name}
            <button
              type="button"
              onClick={(e) => removeAgent(agent.id, e)}
              className="ml-0.5 rounded p-0.5 hover:bg-brand-100 transition-colors"
            >
              <svg
                className="h-3 w-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </span>
        ))}

        {value.length === 0 && (
          <span className="text-sm text-text-tertiary">{placeholder}</span>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white rounded-xl border border-border-primary shadow-dropdown overflow-hidden">
          {/* Search input */}
          <div className="p-2 border-b border-border-primary">
            <div className="relative">
              <svg
                className="absolute left-3 top-2.5 h-4 w-4 text-text-tertiary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                ref={inputRef}
                type="text"
                className="w-full pl-10 pr-4 py-2 text-sm border-0 rounded-lg bg-surface-tertiary focus:outline-none focus:ring-2 focus:ring-brand-500 placeholder:text-text-tertiary"
                placeholder="Search agents..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>

          {/* Agent list */}
          <div className="max-h-60 overflow-y-auto">
            {isLoading ? (
              <div className="py-8">
                <Spinner size="sm" />
              </div>
            ) : filteredAgents.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm text-text-tertiary">
                  {search
                    ? "No agents match your search"
                    : "No agents available"}
                </p>
              </div>
            ) : (
              filteredAgents.map((agent) => {
                const isSelected = selectedIds.includes(agent.id);
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleAgent(agent);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-surface-tertiary ${
                      isSelected ? "bg-brand-50/50" : ""
                    }`}
                  >
                    <div
                      className={`flex-shrink-0 h-8 w-8 rounded-lg flex items-center justify-center text-sm font-medium transition-colors ${
                        isSelected
                          ? "bg-brand-100 text-brand-700"
                          : "bg-surface-tertiary text-text-secondary"
                      }`}
                    >
                      {agent.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary">
                        {agent.name}
                      </p>
                      <p className="text-xs text-text-tertiary truncate">
                        {agent.email}
                      </p>
                    </div>
                    <div
                      className={`flex-shrink-0 h-5 w-5 rounded-md border-2 flex items-center justify-center transition-all ${
                        isSelected
                          ? "bg-brand-600 border-brand-600"
                          : "border-border-primary"
                      }`}
                    >
                      {isSelected && (
                        <svg
                          className="h-3 w-3 text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {error && <p className="mt-1.5 text-sm text-danger-500">{error}</p>}
    </div>
  );
}
