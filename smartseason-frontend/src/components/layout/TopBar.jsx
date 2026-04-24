import { useAuth } from "../../hooks/useAuth";

export default function TopBar() {
  const { user } = useAuth();

  return (
    <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      <div className="flex flex-1 justify-end gap-x-4 lg:gap-x-6">
        <div className="flex items-center gap-x-4">
          <span className="text-sm text-gray-500">
            Welcome back,{" "}
            <span className="font-medium text-gray-900">{user?.name}</span>
          </span>
          <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-medium">
            {user?.name?.charAt(0)}
          </div>
        </div>
      </div>
    </div>
  );
}
