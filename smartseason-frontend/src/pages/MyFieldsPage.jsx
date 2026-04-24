import { useState } from "react";
import { Link } from "react-router-dom";
import { useFields } from "../hooks/useFields";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import EmptyState from "../components/ui/EmptyState";
import { getCropIcon, formatDate, getStageColor } from "../utils/formatters";
import { FIELD_STATUSES } from "../utils/constants";

export default function MyFieldsPage() {
  const { fields, isLoading } = useFields();
  const [expandedField, setExpandedField] = useState(null);

  if (isLoading) return <Spinner size="lg" className="h-96" />;

  const fieldsNeedingAttention = fields.filter(
    (f) => f.computed_status === "at_risk" || f.current_stage === "ready",
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">My Fields</h2>
        <p className="text-sm text-gray-500 mt-1">
          Fields assigned to you for monitoring
        </p>
      </div>

      {/* Attention Alert */}
      {fieldsNeedingAttention.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <span className="text-amber-600 text-lg">⚠️</span>
            <div>
              <p className="text-sm font-medium text-amber-800">
                {fieldsNeedingAttention.length} field
                {fieldsNeedingAttention.length > 1 ? "s" : ""} need
                {fieldsNeedingAttention.length === 1 ? "s" : ""} your attention
              </p>
              <p className="text-xs text-amber-600 mt-0.5">
                These fields are either at risk or ready for harvest
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Fields Grid */}
      {fields.length === 0 ? (
        <EmptyState
          icon="🌱"
          title="No assigned fields"
          description="You don't have any fields assigned to you yet. Contact your coordinator."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {fields.map((field) => {
            const needsAttention =
              field.computed_status === "at_risk" ||
              field.current_stage === "ready";

            return (
              <Card
                key={field.id}
                hover
                className={needsAttention ? "ring-2 ring-amber-400" : ""}
              >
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
                  <div className="flex flex-col items-end gap-1">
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
                    {needsAttention && (
                      <span className="text-xs text-amber-600 font-medium">
                        ⚠️ Action needed
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2 text-sm mb-4">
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
                  {field.last_update_at && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Last Update</span>
                      <span className="text-gray-900">
                        {formatDate(field.last_update_at)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <Link to={`/fields/${field.id}`}>
                    <Button variant="secondary" size="sm" className="w-full">
                      View Details & Update
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
