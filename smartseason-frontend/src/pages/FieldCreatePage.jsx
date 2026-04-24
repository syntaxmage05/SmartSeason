import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { fieldsAPI } from "../api/fields";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Card from "../components/ui/Card";
import MultiSelect from "../components/ui/MultiSelect";
import { FIELD_STAGES } from "../utils/constants";
import toast from "react-hot-toast";

export default function FieldCreatePage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    crop_type: "",
    planting_date: new Date().toISOString().split("T")[0],
    current_stage: "planted",
  });
  const [selectedAgents, setSelectedAgents] = useState([]);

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
      const response = await fieldsAPI.create(formData);
      const fieldId = response.data.field.id;

      if (selectedAgents.length > 0) {
        await Promise.all(
          selectedAgents.map((agent) =>
            fieldsAPI.assignAgent(fieldId, agent.id),
          ),
        );
      }

      toast.success("Field created successfully");
      navigate(`/fields/${fieldId}`);
    } catch (err) {
      if (err.errors) {
        const serverErrors = {};
        err.errors.forEach((error) => {
          const [field] = error.split(" ");
          serverErrors[field.toLowerCase()] = error;
        });
        setErrors(serverErrors);
      }
      toast.error(err.message || "Failed to create field");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">
          Create New Field
        </h2>
        <p className="text-sm text-text-tertiary mt-1">
          Add a new field and assign agents to monitor it
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Field Name"
              placeholder="e.g., North Field"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              error={errors.name}
              required
            />
            <Input
              label="Crop Type"
              placeholder="e.g., Corn, Wheat, Soybeans"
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
              label="Initial Stage"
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

          <div className="md:col-span-2">
            <MultiSelect
              label="Assign Field Agents"
              placeholder="Select agents to assign..."
              value={selectedAgents}
              onChange={setSelectedAgents}
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-border-primary">
            <Button type="submit" isLoading={isSubmitting} size="lg">
              Create Field
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate("/fields")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
