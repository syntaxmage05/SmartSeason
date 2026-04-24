import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fieldService } from "../api/fieldService";
import toast from "react-hot-toast";

export default function FieldForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    name: "",
    crop_type: "",
    planting_date: "",
    current_stage: "planted",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEditing) {
      loadField();
    }
  }, [id]);

  const loadField = async () => {
    try {
      const response = await fieldService.getField(id);
      const field = response.data.field;
      setFormData({
        name: field.name,
        crop_type: field.crop_type,
        planting_date: field.planting_date,
        current_stage: field.current_stage,
      });
    } catch (error) {
      toast.error("Failed to load field");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEditing) {
        await fieldService.updateField(id, formData);
        toast.success("Field updated");
      } else {
        await fieldService.createField(formData);
        toast.success("Field created");
      }
      navigate("/fields");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save field");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">
        {isEditing ? "Edit Field" : "Create New Field"}
      </h2>

      <div className="field-card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Field Name *
              </label>
              <input
                type="text"
                className="input-field"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
                placeholder="e.g., North Field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Crop Type *
              </label>
              <input
                type="text"
                className="input-field"
                value={formData.crop_type}
                onChange={(e) =>
                  setFormData({ ...formData, crop_type: e.target.value })
                }
                required
                placeholder="e.g., Corn"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Planting Date *
              </label>
              <input
                type="date"
                className="input-field"
                value={formData.planting_date}
                onChange={(e) =>
                  setFormData({ ...formData, planting_date: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Stage
              </label>
              <select
                className="select-field"
                value={formData.current_stage}
                onChange={(e) =>
                  setFormData({ ...formData, current_stage: e.target.value })
                }
              >
                <option value="planted">Planted</option>
                <option value="growing">Growing</option>
                <option value="ready">Ready</option>
                <option value="harvested">Harvested</option>
              </select>
            </div>
          </div>

          <div className="flex space-x-4">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading
                ? "Saving..."
                : isEditing
                  ? "Update Field"
                  : "Create Field"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/fields")}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
