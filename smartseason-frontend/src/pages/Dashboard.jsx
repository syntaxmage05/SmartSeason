import { useState, useEffect } from "react";
import { dashboardService } from "../services/dashboardService";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await dashboardService.getSummary();
      setData(response.data);
    } catch (error) {
      toast.error("Failed to load dashboard");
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

  if (!data) return null;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {isAdmin ? "Farm Overview" : "My Fields"}
        </h2>
        {isAdmin && (
          <Link to="/fields/new" className="btn-primary">
            + New Field
          </Link>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Total Fields"
          value={data.summary.total_fields}
          icon="🌾"
          color="bg-blue-500"
        />
        <StatsCard
          title="Active"
          value={data.summary.active_fields}
          icon="🌱"
          color="bg-green-500"
        />
        <StatsCard
          title="At Risk"
          value={data.summary.at_risk_fields}
          icon="⚠️"
          color="bg-red-500"
        />
        <StatsCard
          title="Completed"
          value={data.summary.completed_fields}
          icon="✅"
          color="bg-indigo-500"
        />
      </div>

      {/* Stage Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="field-card">
          <h3 className="text-lg font-semibold mb-4">Fields by Stage</h3>
          <div className="space-y-3">
            {Object.entries(data.by_stage).map(([stage, count]) => (
              <div key={stage} className="flex items-center">
                <span className="w-24 text-sm font-medium text-gray-600 capitalize">
                  {stage}
                </span>
                <div className="flex-1 mx-3">
                  <div className="bg-gray-200 rounded-full h-2.5">
                    <div
                      className="bg-primary h-2.5 rounded-full"
                      style={{
                        width: `${
                          data.summary.total_fields > 0
                            ? (count / data.summary.total_fields) * 100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-700">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Crop Distribution */}
        <div className="field-card">
          <h3 className="text-lg font-semibold mb-4">Crop Distribution</h3>
          <div className="space-y-3">
            {Object.entries(data.by_crop).map(([crop, count]) => (
              <div key={crop} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">
                  {crop}
                </span>
                <span className="text-sm font-semibold text-gray-700">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon, color }) {
  return (
    <div className="field-card">
      <div className="flex items-center">
        <div className={`${color} rounded-lg p-3`}>
          <span className="text-2xl">{icon}</span>
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}
