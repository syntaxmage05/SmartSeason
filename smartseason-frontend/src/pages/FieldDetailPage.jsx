import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { fieldsAPI } from "../api/fields";
import { useAuth } from "../hooks/useAuth";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Spinner from "../components/ui/Spinner";
import EmptyState from "../components/ui/EmptyState";
import {
  getCropIcon,
  formatDate,
  formatDateTime,
  getStageColor,
} from "../utils/formatters";
import { FIELD_STAGES, FIELD_STATUSES } from "../utils/constants";
import toast from "react-hot-toast";

export default function FieldDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, isAgent } = useAuth();

  const [field, setField] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [updateForm, setUpdateForm] = useState({ stage: "", notes: "" });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadFieldData();
  }, [id]);

  const loadFieldData = async () => {
    try {
      setIsLoading(true);
      const [fieldRes, updatesRes] = await Promise.all([
        fieldsAPI.get(id),
        fieldsAPI.getUpdates(id),
        fieldsAPI.list(),
      ]);
      setField(fieldRes.data.field);
      setUpdates(updatesRes.data.updates);

      // Set current agents
      setAvailableAgents(fieldRes.data.field.assigned_agents || []);
    } catch (err) {
      toast.error("Failed to load field data");
      navigate("/fields");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddUpdate = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!updateForm.stage) {
      setErrors({ stage: "Stage is required" });
      return;
    }

    try {
      setIsSubmitting(true);
      await fieldsAPI.addUpdate(id, {
        stage: updateForm.stage,
        notes: updateForm.notes,
      });
      toast.success("Update recorded successfully");
      setShowUpdateForm(false);
      setUpdateForm({ stage: "", notes: "" });
      loadFieldData();
    } catch (err) {
      toast.error(err.message || "Failed to add update");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAssignAgent = async (agentId) => {
    try {
      await fieldsAPI.assignAgent(id, agentId);
      toast.success("Agent assigned successfully");
      loadFieldData();
    } catch (err) {
      toast.error(err.message || "Failed to assign agent");
    }
  };

  const handleRemoveAgent = async (agentId) => {
    try {
      await fieldsAPI.removeAgent(id, agentId);
      toast.success("Agent removed successfully");
      loadFieldData();
    } catch (err) {
      toast.error(err.message || "Failed to remove agent");
    }
  };

  if (isLoading) return <Spinner size="lg" className="h-96" />;
  if (!field) return null;

  const statusVariant =
    field.computed_status === "active"
      ? "success"
      : field.computed_status === "at_risk"
        ? "danger"
        : "info";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="text-3xl">{getCropIcon(field.crop_type)}</span>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{field.name}</h2>
              <p className="text-sm text-gray-500">{field.crop_type}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={statusVariant}>
            {FIELD_STATUSES[field.computed_status]?.label}
          </Badge>
          {isAdmin && (
            <Link to={`/fields/${id}/edit`}>
              <Button variant="secondary">Edit Field</Button>
            </Link>
          )}
          <Link to={isAdmin ? "/fields" : "/my-fields"}>
            <Button variant="secondary">Back</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Field Information */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <h3 className="text-base font-semibold text-gray-900 mb-4">
              Field Details
            </h3>
            <dl className="space-y-4">
              <div className="flex justify-between border-b border-gray-100 pb-3">
                <dt className="text-sm text-gray-500">Current Stage</dt>
                <dd>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${getStageColor(field.current_stage)}`}
                  >
                    {field.current_stage}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-3">
                <dt className="text-sm text-gray-500">Planting Date</dt>
                <dd className="text-sm font-medium text-gray-900">
                  {formatDate(field.planting_date)}
                </dd>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-3">
                <dt className="text-sm text-gray-500">Days Since Planting</dt>
                <dd className="text-sm font-medium text-gray-900">
                  {field.days_since_planting} days
                </dd>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-3">
                <dt className="text-sm text-gray-500">Last Update</dt>
                <dd className="text-sm font-medium text-gray-900">
                  {field.last_update_at
                    ? formatDateTime(field.last_update_at)
                    : "No updates"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Managed By</dt>
                <dd className="text-sm font-medium text-gray-900">
                  {field.admin?.name}
                </dd>
              </div>
            </dl>
          </Card>

          {/* Assigned Agents */}
          <Card>
            <h3 className="text-base font-semibold text-gray-900 mb-4">
              Assigned Agents ({field.assigned_agents_count})
            </h3>
            {field.assigned_agents?.length > 0 ? (
              <ul className="space-y-2">
                {field.assigned_agents.map((agent) => (
                  <li
                    key={agent.id}
                    className="flex items-center justify-between py-2"
                  >
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-sm font-medium">
                        {agent.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {agent.name}
                        </p>
                        <p className="text-xs text-gray-500">{agent.email}</p>
                      </div>
                    </div>
                    {isAdmin && (
                      <button
                        onClick={() => handleRemoveAgent(agent.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">No agents assigned</p>
            )}
          </Card>
        </div>

        {/* Updates Timeline */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-semibold text-gray-900">
                Field Updates
              </h3>
              {isAgent && (
                <Button
                  size="sm"
                  onClick={() => setShowUpdateForm(!showUpdateForm)}
                >
                  {showUpdateForm ? "Cancel" : "+ Add Update"}
                </Button>
              )}
            </div>

            {/* Update Form */}
            {showUpdateForm && (
              <form
                onSubmit={handleAddUpdate}
                className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="space-y-4">
                  <Select
                    label="Stage"
                    options={[
                      { value: "", label: "Select stage..." },
                      ...FIELD_STAGES.map((s) => ({
                        value: s.value,
                        label: s.label,
                      })),
                    ]}
                    value={updateForm.stage}
                    onChange={(e) =>
                      setUpdateForm({ ...updateForm, stage: e.target.value })
                    }
                    error={errors.stage}
                    required
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Notes / Observations
                    </label>
                    <textarea
                      rows={3}
                      className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                      placeholder="Describe what you observed..."
                      value={updateForm.notes}
                      onChange={(e) =>
                        setUpdateForm({ ...updateForm, notes: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" isLoading={isSubmitting}>
                      Submit Update
                    </Button>
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={() => setShowUpdateForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </form>
            )}

            {/* Updates List */}
            {updates.length > 0 ? (
              <div className="flow-root">
                <ul className="-mb-8">
                  {updates.map((update, index) => (
                    <li key={update.id}>
                      <div className="relative pb-8">
                        {index !== updates.length - 1 && (
                          <span
                            className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200"
                            aria-hidden="true"
                          />
                        )}
                        <div className="relative flex gap-x-3">
                          <div>
                            <span className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center ring-8 ring-white">
                              <span className="text-xs">📝</span>
                            </span>
                          </div>
                          <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                            <div>
                              <p className="text-sm text-gray-900">
                                Stage changed to{" "}
                                <span
                                  className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${getStageColor(update.stage)}`}
                                >
                                  {update.stage}
                                </span>
                              </p>
                              {update.notes && (
                                <p className="mt-1 text-sm text-gray-500">
                                  {update.notes}
                                </p>
                              )}
                              <p className="mt-1 text-xs text-gray-400">
                                By {update.agent?.name}
                              </p>
                            </div>
                            <div className="whitespace-nowrap text-right text-xs text-gray-400">
                              {formatDateTime(update.created_at)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <EmptyState
                icon="📝"
                title="No updates yet"
                description="Field updates will appear here once agents submit observations"
              />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
