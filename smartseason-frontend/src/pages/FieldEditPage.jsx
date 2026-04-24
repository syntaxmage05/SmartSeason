import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fieldsAPI } from "../api/fields";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Card from "../components/ui/Card";
import Spinner from "../components/ui/Spinner";
import MultiSelect from "../components/ui/MultiSelect";
import { FIELD_STAGES } from "../utils/constants";
import toast from "react-hot-toast";

export default function FieldEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    crop_type: "",
    planting_date: "",
    current_stage: "planted",
  });
  const [selectedAgents, setSelectedAgents] = useState([]);
  const [originalAgentIds, setOriginalAgentIds] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const loadField = async () => {
      try {
        setIsLoading(true);
        const response = await fieldsAPI.get(id);
        const field = response.data.field;

        if (!cancelled) {
          setFormData({
            name: field.name,
            crop_type: field.crop_type,
            planting_date: field.planting_date,
            current_stage: field.current_stage,
          });
          setSelectedAgents(field.assigned_agents || []);
          setOriginalAgentIds((field.assigned_agents || []).map((a) => a.id));
        }
      } catch {
        if (!cancelled) {
          toast.error("Failed to load field");
          navigate("/fields");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadField();
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Field name is required";
    if (!formData.crop_type.trim())
      newErrors.crop_type = "Crop type is required";
    if (!formData.planting_date)
      newErrors.planting_date = "Planting date is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      await fieldsAPI.update(id, formData);

      const currentIds = selectedAgents.map((a) => a.id);
      const toAdd = selectedAgents.filter(
        (a) => !originalAgentIds.includes(a.id),
      );
      const toRemove = originalAgentIds.filter(
        (oid) => !currentIds.includes(oid),
      );

      if (toAdd.length > 0) {
        await Promise.all(
          toAdd.map((agent) => fieldsAPI.assignAgent(id, agent.id)),
        );
      }
      if (toRemove.length > 0) {
        await Promise.all(
          toRemove.map((agentId) => fieldsAPI.removeAgent(id, agentId)),
        );
      }

      toast.success("Field updated successfully");
      navigate(`/fields/${id}`);
    } catch (err) {
      if (err.errors) {
        const serverErrors = {};
        err.errors.forEach((error) => {
          const [field] = error.split(" ");
          serverErrors[field.toLowerCase()] = error;
        });
        setErrors(serverErrors);
      }
      toast.error(err.message || "Failed to update field");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <Spinner size="lg" className="h-96" />;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Edit Field</h2>
        <p className="text-sm text-text-tertiary mt-1">
          Update field information and manage agents
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Field Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              error={errors.name}
              required
            />
            <Input
              label="Crop Type"
              value={formData.crop_type}
              onChange={(e) =>
                setFormData({ ...formData, crop_type: e.target.value })
              }
              error={errors.crop_type}
              required
            />
            <Input
              label="Planting Date"
              type="date"
              value={formData.planting_date}
              onChange={(e) =>
                setFormData({ ...formData, planting_date: e.target.value })
              }
              error={errors.planting_date}
              required
            />
            <Select
              label="Current Stage"
              options={FIELD_STAGES.map((s) => ({
                value: s.value,
                label: s.label,
              }))}
              value={formData.current_stage}
              onChange={(e) =>
                setFormData({ ...formData, current_stage: e.target.value })
              }
            />
          </div>

          <MultiSelect
            label="Manage Assigned Agents"
            placeholder="Select agents..."
            value={selectedAgents}
            onChange={setSelectedAgents}
          />

          <div className="flex gap-3 pt-4 border-t border-border-primary">
            <Button type="submit" isLoading={isSubmitting} size="lg">
              Save Changes
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate(`/fields/${id}`)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
