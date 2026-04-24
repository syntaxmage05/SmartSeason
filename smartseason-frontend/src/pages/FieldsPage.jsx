import { useFields } from "../hooks/useFields";
import { Link } from "react-router-dom";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Spinner from "../components/ui/Spinner";
import EmptyState from "../components/ui/EmptyState";
import { getCropIcon, formatDate, getStageColor } from "../utils/formatters";
import { FIELD_STAGES, FIELD_STATUSES } from "../utils/constants";

export default function FieldsPage() {
  const { fields, pagination, isLoading, params, setParams, refetch } =
    useFields();

  const handleFilterChange = (key, value) => {
    setParams((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setParams({ page: 1, per_page: 10 });
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This action cannot be undone.`)) return;

    try {
      const { default: toast } = await import("react-hot-toast");
      await fieldsAPI.delete(id);
      toast.success("Field deleted");
      refetch();
    } catch (err) {
      const { default: toast } = await import("react-hot-toast");
      toast.error(err.message || "Failed to delete field");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Fields</h2>
          <p className="text-sm text-gray-500 mt-1">Manage all farm fields</p>
        </div>
        <Link to="/fields/new">
          <Button>+ New Field</Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="!p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Input
            label="Crop Type"
            placeholder="Filter by crop..."
            value={params.crop_type || ""}
            onChange={(e) => handleFilterChange("crop_type", e.target.value)}
          />
          <Select
            label="Stage"
            options={[{ value: "", label: "All Stages" }, ...FIELD_STAGES]}
            value={params.stage || ""}
            onChange={(e) => handleFilterChange("stage", e.target.value)}
          />
          <Select
            label="Status"
            options={[
              { value: "", label: "All Statuses" },
              ...Object.entries(FIELD_STATUSES).map(([value, { label }]) => ({
                value,
                label,
              })),
            ]}
            value={params.status || ""}
            onChange={(e) => handleFilterChange("status", e.target.value)}
          />
          <div className="flex items-end">
            <Button
              variant="secondary"
              onClick={clearFilters}
              className="w-full"
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Fields Grid */}
      {isLoading ? (
        <Spinner size="lg" className="h-64" />
      ) : fields.length === 0 ? (
        <EmptyState
          icon="🌾"
          title="No fields found"
          description="Create your first field to get started"
          action={
            <Link to="/fields/new">
              <Button>Create Field</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {fields.map((field) => (
              <Card key={field.id} hover>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">
                      {getCropIcon(field.crop_type)}
                    </span>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {field.name}
                      </h3>
                      <p className="text-sm text-gray-500">{field.crop_type}</p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      field.computed_status === "active"
                        ? "success"
                        : field.computed_status === "at_risk"
                          ? "danger"
                          : "info"
                    }
                  >
                    {FIELD_STATUSES[field.computed_status]?.label}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Stage</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${getStageColor(field.current_stage)}`}
                    >
                      {field.current_stage}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Planted</span>
                    <span className="text-gray-900">
                      {formatDate(field.planting_date)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Days Active</span>
                    <span className="text-gray-900">
                      {field.days_since_planting} days
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
                  <Link to={`/fields/${field.id}`} className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full">
                      View
                    </Button>
                  </Link>
                  <Link to={`/fields/${field.id}/edit`} className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full">
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="danger"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleDelete(field.id, field.name)}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.total_pages > 1 && (
            <div className="flex items-center justify-between bg-white px-4 py-3 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-700">
                Showing page{" "}
                <span className="font-medium">{pagination.current_page}</span>{" "}
                of <span className="font-medium">{pagination.total_pages}</span>{" "}
                ({pagination.total_count} total fields)
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.current_page <= 1}
                  onClick={() =>
                    setParams((prev) => ({ ...prev, page: prev.page - 1 }))
                  }
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.current_page >= pagination.total_pages}
                  onClick={() =>
                    setParams((prev) => ({ ...prev, page: prev.page + 1 }))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
