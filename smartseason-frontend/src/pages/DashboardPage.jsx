import { useDashboard } from "../hooks/useDashboard";
import { useAuth } from "../hooks/useAuth";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Spinner from "../components/ui/Spinner";
import { getCropIcon } from "../utils/formatters";

function StatCard({ icon, label, value, color }) {
  return (
    <Card>
      <div className="flex items-center">
        <div
          className={`h-12 w-12 rounded-lg flex items-center justify-center text-xl ${color}`}
        >
          {icon}
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="text-3xl font-semibold text-gray-900 mt-0.5">{value}</p>
        </div>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { data, isLoading } = useDashboard();
  const { isAdmin } = useAuth();

  if (isLoading) return <Spinner size="lg" className="h-96" />;
  if (!data) return null;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          {isAdmin ? "Farm Overview" : "My Fields Overview"}
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          {isAdmin
            ? "Monitor all fields across the farm"
            : "Track your assigned fields"}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon="🌾"
          label="Total Fields"
          value={data.summary.total_fields}
          color="bg-indigo-50"
        />
        <StatCard
          icon="🌱"
          label="Active"
          value={data.summary.active_fields}
          color="bg-emerald-50"
        />
        <StatCard
          icon="⚠️"
          label="At Risk"
          value={data.summary.at_risk_fields}
          color="bg-red-50"
        />
        <StatCard
          icon="✅"
          label="Completed"
          value={data.summary.completed_fields}
          color="bg-blue-50"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stage Distribution */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 mb-4">
            Stage Distribution
          </h3>
          <div className="space-y-3">
            {Object.entries(data.by_stage).map(([stage, count]) => (
              <div key={stage}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 capitalize">{stage}</span>
                  <span className="font-medium text-gray-900">{count}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                    style={{
                      width: `${
                        data.summary.total_fields > 0
                          ? (count / data.summary.total_fields) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Crop Distribution */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 mb-4">
            Crop Distribution
          </h3>
          <div className="space-y-3">
            {Object.entries(data.by_crop).map(([crop, count]) => (
              <div
                key={crop}
                className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{getCropIcon(crop)}</span>
                  <span className="text-sm font-medium text-gray-900">
                    {crop}
                  </span>
                </div>
                <Badge variant="info">{count} fields</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
