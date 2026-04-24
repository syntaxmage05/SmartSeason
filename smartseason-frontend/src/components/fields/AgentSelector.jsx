// src/components/fields/AgentSelector.jsx
import { useState, useEffect } from "react";
import { usersAPI } from "../../api/users";
import Button from "../ui/Button";
import Spinner from "../ui/Spinner";

export default function AgentSelector({ selectedAgents = [], onChange }) {
  const [agents, setAgents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      const response = await usersAPI.getAgents();
      setAgents(response.data.agents);
    } catch (err) {
      console.error("Failed to load agents:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAgent = (agent) => {
    const isSelected = selectedAgents.some((a) => a.id === agent.id);
    if (isSelected) {
      onChange(selectedAgents.filter((a) => a.id !== agent.id));
    } else {
      onChange([...selectedAgents, agent]);
    }
  };

  const filteredAgents = agents.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase()),
  );

  if (isLoading) return <Spinner size="sm" className="py-4" />;

  return (
    <div>
      <label className="block text-sm font-medium text-text-primary mb-1.5">
        Assign Field Agents
      </label>

      {/* Search */}
      <div className="relative mb-3">
        <input
          type="text"
          className="block w-full rounded-xl border border-border-primary pl-10 pr-4 py-2 text-sm placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
          placeholder="Search agents..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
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
      </div>

      {/* Selected Agents */}
      {selectedAgents.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-medium text-text-tertiary mb-2">
            Selected ({selectedAgents.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedAgents.map((agent) => (
              <span
                key={agent.id}
                className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-brand-50 border border-brand-200 text-brand-700 text-xs font-medium"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded bg-brand-100 text-brand-600 text-[10px] font-bold">
                  {agent.name.charAt(0)}
                </span>
                {agent.name}
                <button
                  type="button"
                  onClick={() => toggleAgent(agent)}
                  className="ml-0.5 rounded-md p-0.5 hover:bg-brand-100 transition-colors"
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
          </div>
        </div>
      )}

      {/* Agent List */}
      <div className="border border-border-primary rounded-xl divide-y divide-border-primary max-h-48 overflow-y-auto">
        {filteredAgents.length === 0 ? (
          <p className="text-sm text-text-tertiary text-center py-4">
            {search ? "No agents match your search" : "No agents available"}
          </p>
        ) : (
          filteredAgents.map((agent) => {
            const isSelected = selectedAgents.some((a) => a.id === agent.id);
            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => toggleAgent(agent)}
                className={`w-full flex items-center gap-3 p-3 text-left transition-colors hover:bg-surface-tertiary ${
                  isSelected ? "bg-brand-50/50" : ""
                }`}
              >
                <div className="flex-shrink-0">
                  <div
                    className={`h-8 w-8 rounded-lg flex items-center justify-center text-sm font-medium transition-colors ${
                      isSelected
                        ? "bg-brand-100 text-brand-700"
                        : "bg-surface-tertiary text-text-secondary"
                    }`}
                  >
                    {agent.name.charAt(0)}
                  </div>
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

      {selectedAgents.length === 0 && (
        <p className="mt-1.5 text-xs text-text-tertiary">
          No agents assigned. You can assign agents later.
        </p>
      )}
    </div>
  );
}
