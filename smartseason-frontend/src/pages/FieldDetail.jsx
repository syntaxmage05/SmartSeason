import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { fieldService } from "../services/fieldService";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";

export default function FieldDetail() {
  const { id } = useParams();
  const { isAgent } = useAuth();
  const [field, setField] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [updateData, setUpdateData] = useState({
    stage: "",
    notes: "",
  });

  useEffect(() => {
    loadField();
  }, [id]);

  const loadField = async () => {
    try {
      setLoading(true);
      const response = await fieldService.getField(id);
      setField(response.data.field);

      const updatesResponse = await fieldService.getUpdates(id);
      setUpdates(updatesResponse.data.updates);
    } catch (error) {
      toast.error("Failed to load field");
    } finally {
      setLoading(false);
    }
  };

  const handleAddUpdate = async (e) => {
    e.preventDefault();
    try {
      await fieldService.addUpdate(id, updateData);
      toast.success("Update added");
      setShowUpdateForm(false);
      setUpdateData({ stage: "", notes: "" });
      loadField();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add update");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!field) return null;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">{field.name}</h2>
        <Link to="/fields" className="btn-secondary">
          Back to Fields
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Field Info */}
        <div className="lg:col-span-1">
          <div className="field-card">
            <h3 className="text-lg font-semibold mb-4">Field Information</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-500">Crop Type</label>
                <p className="font-medium">{field.crop_type}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Current Stage</label>
                <p className="font-medium capitalize">{field.current_stage}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Status</label>
                <span
                  className={`status-badge status-${field.computed_status} ml-2`}
                >
                  {field.computed_status.replace("_", " ")}
                </span>
              </div>
              <div>
                <label className="text-sm text-gray-500">Planting Date</label>
                <p className="font-medium">{field.planting_date}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  Days Since Planting
                </label>
                <p className="font-medium">{field.days_since_planting} days</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Admin</label>
                <p className="font-medium">{field.admin?.name}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Updates */}
        <div className="lg:col-span-2">
          <div className="field-card">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Field Updates</h3>
              {isAgent && (
                <button
                  onClick={() => setShowUpdateForm(!showUpdateForm)}
                  className="btn-primary text-sm"
                >
                  Add Update
                </button>
              )}
            </div>

            {showUpdateForm && (
              <form
                onSubmit={handleAddUpdate}
                className="mb-6 p-4 bg-gray-50 rounded-lg"
              >
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stage
                  </label>
                  <select
                    className="select-field"
                    value={updateData.stage}
                    onChange={(e) =>
                      setUpdateData({ ...updateData, stage: e.target.value })
                    }
                    required
                  >
                    <option value="">Select stage</option>
                    <option value="planted">Planted</option>
                    <option value="growing">Growing</option>
                    <option value="ready">Ready</option>
                    <option value="harvested">Harvested</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                  </label>
                  <textarea
                    className="input-field"
                    rows="3"
                    value={updateData.notes}
                    onChange={(e) =>
                      setUpdateData({ ...updateData, notes: e.target.value })
                    }
                    placeholder="Enter observations..."
                  ></textarea>
                </div>
                <div className="flex space-x-2">
                  <button type="submit" className="btn-primary">
                    Submit
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUpdateForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {updates.map((update) => (
                <div key={update.id} className="border-l-4 border-primary pl-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-medium capitalize">
                        {update.stage}
                      </span>
                      <span className="text-sm text-gray-500 ml-2">
                        by {update.agent.name}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(update.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {update.notes && (
                    <p className="text-sm text-gray-600 mt-1">{update.notes}</p>
                  )}
                </div>
              ))}
              {updates.length === 0 && (
                <p className="text-gray-500 text-center py-4">No updates yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
