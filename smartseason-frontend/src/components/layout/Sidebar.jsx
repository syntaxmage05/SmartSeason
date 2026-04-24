import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const navigation = {
  admin: [
    { name: "Dashboard", href: "/dashboard", icon: "📊" },
    { name: "Fields", href: "/fields", icon: "🌾" },
  ],
  agent: [
    { name: "Dashboard", href: "/dashboard", icon: "📊" },
    { name: "My Fields", href: "/my-fields", icon: "🌱" },
  ],
};

export default function Sidebar() {
  const { user, isAdmin, isAgent, logout } = useAuth();
  const location = useLocation();

  const links = isAdmin ? navigation.admin : navigation.agent;

  return (
    <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6 pb-4">
        <div className="flex h-16 shrink-0 items-center">
          <h1 className="text-xl font-bold text-gray-900">🌾 SmartSeason</h1>
        </div>
        <nav className="flex flex-1 flex-col">
          <ul role="list" className="flex flex-1 flex-col gap-y-2">
            {links.map((item) => {
              const isActive =
                location.pathname === item.href ||
                (item.href !== "/dashboard" &&
                  location.pathname.startsWith(item.href));

              return (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    className={`group flex gap-x-3 rounded-lg p-2 text-sm font-semibold leading-6 transition-colors
                      ${
                        isActive
                          ? "bg-gray-50 text-indigo-600"
                          : "text-gray-700 hover:text-indigo-600 hover:bg-gray-50"
                      }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-auto border-t border-gray-200 pt-4">
            <div className="flex items-center gap-x-3 px-2 py-2">
              <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-medium">
                {user?.name?.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="mt-2 w-full rounded-lg px-2 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
            >
              Sign out
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
