import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fieldService } from "../services/fieldService";
import toast from "react-hot-toast";

export default function FieldList() {
  const [fields, setFields] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    crop_type: "",
    stage: "",
    status: "",
    page: 1,
  });

  useEffect(() => {
    loadFields();
  }, [filters]);

  const loadFields = async () => {
    try {
      setLoading(true);
      const response = await fieldService.getFields(filters);
      setFields(response.data.fields);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error("Failed to load fields");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this field?")) return;

    try {
      await fieldService.deleteField(id);
      toast.success("Field deleted");
      loadFields();
    } catch (error) {
      toast.error("Failed to delete field");
    }
  };

  const statusColor = (status) => {
    switch (status) {
      case "active":
        return "status-active";
      case "at_risk":
        return "status-at_risk";
      case "completed":
        return "status-completed";
      default:
        return "bg-gray-100 text-gray-800";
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
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Fields</h2>
        <Link to="/fields/new" className="btn-primary">
          + New Field
        </Link>
      </div>

      {/* Filters */}
      <div className="field-card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Crop Type
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="Filter by crop..."
              value={filters.crop_type}
              onChange={(e) =>
                setFilters({ ...filters, crop_type: e.target.value, page: 1 })
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stage
            </label>
            <select
              className="select-field"
              value={filters.stage}
              onChange={(e) =>
                setFilters({ ...filters, stage: e.target.value, page: 1 })
              }
            >
              <option value="">All Stages</option>
              <option value="planted">Planted</option>
              <option value="growing">Growing</option>
              <option value="ready">Ready</option>
              <option value="harvested">Harvested</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              className="select-field"
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value, page: 1 })
              }
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="at_risk">At Risk</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() =>
                setFilters({ crop_type: "", stage: "", status: "", page: 1 })
              }
              className="btn-secondary w-full"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Fields Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {fields.map((field) => (
          <div key={field.id} className="field-card">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold">{field.name}</h3>
              <span
                className={`status-badge ${statusColor(field.computed_status)}`}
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
            <div className="mt-4 flex space-x-2">
              <Link
                to={`/fields/${field.id}`}
                className="btn-primary text-sm flex-1 text-center"
              >
                View
              </Link>
              <Link
                to={`/fields/${field.id}/edit`}
                className="btn-secondary text-sm flex-1 text-center"
              >
                Edit
              </Link>
              <button
                onClick={() => handleDelete(field.id)}
                className="btn-danger text-sm flex-1"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {pagination && pagination.total_pages > 1 && (
        <div className="mt-6 flex justify-center space-x-2">
          <button
            onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
            disabled={filters.page === 1}
            className="btn-secondary text-sm"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-sm">
            Page {pagination.current_page} of {pagination.total_pages}
          </span>
          <button
            onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
            disabled={filters.page === pagination.total_pages}
            className="btn-secondary text-sm"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
