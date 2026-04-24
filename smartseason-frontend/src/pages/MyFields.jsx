import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fieldService } from "../api/fieldService";
import toast from "react-hot-toast";

export default function MyFields() {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFields();
  }, []);

  const loadFields = async () => {
    try {
      const response = await fieldService.getFields();
      setFields(response.data.fields);
    } catch (error) {
      toast.error("Failed to load fields");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">My Assigned Fields</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {fields.map((field) => (
          <Link key={field.id} to={`/fields/${field.id}`}>
            <div className="field-card hover:border-primary cursor-pointer">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold">{field.name}</h3>
                <span
                  className={`status-badge ${
                    field.computed_status === "active"
                      ? "status-active"
                      : field.computed_status === "at_risk"
                        ? "status-at_risk"
                        : "status-completed"
                  }`}
                >
                  {field.computed_status.replace("_", " ")}
                </span>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <p>
                  <strong>Crop:</strong> {field.crop_type}
                </p>
                <p>
                  <strong>Stage:</strong> {field.current_stage}
                </p>
                <p>
                  <strong>Planted:</strong> {field.planting_date}
                </p>
                <p>
                  <strong>Days:</strong> {field.days_since_planting}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {fields.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No fields assigned yet.
        </div>
      )}
    </div>
  );
}
