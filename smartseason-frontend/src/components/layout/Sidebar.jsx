import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const navigation = {
  admin: [
    { name: "Dashboard", href: "/dashboard", icon: "⊞" },
    { name: "Fields", href: "/fields", icon: "⊟" },
  ],
  agent: [
    { name: "Dashboard", href: "/dashboard", icon: "⊞" },
    { name: "My Fields", href: "/my-fields", icon: "⊟" },
  ],
};

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();

  const links = isAdmin ? navigation.admin : navigation.agent;

  return (
    <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-border-primary bg-surface-primary px-6 pb-6">
        <div className="flex h-16 shrink-0 items-center">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center text-white text-lg">
              🌾
            </div>
            <div>
              <h1 className="text-lg font-bold text-text-primary leading-tight">
                SmartSeason
              </h1>
              <p className="text-xs text-text-tertiary leading-tight">
                Field Monitoring
              </p>
            </div>
          </div>
        </div>
        <nav className="flex flex-1 flex-col">
          <ul role="list" className="flex flex-1 flex-col gap-y-1">
            {links.map((item) => {
              const isActive =
                location.pathname === item.href ||
                (item.href !== "/dashboard" &&
                  location.pathname.startsWith(item.href));

              return (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    className={`group flex items-center gap-x-3 rounded-xl p-2.5 text-sm font-medium leading-6 transition-all duration-200
                      ${
                        isActive
                          ? "bg-brand-50 text-brand-700"
                          : "text-text-secondary hover:text-text-primary hover:bg-surface-tertiary"
                      }
                    `}
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-border-primary bg-white text-base group-hover:border-brand-200 transition-colors">
                      {item.icon}
                    </span>
                    {item.name}
                    {isActive && (
                      <span className="ml-auto h-2 w-2 rounded-full bg-brand-500" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-auto border-t border-border-primary pt-4">
            <div className="flex items-center gap-x-3 px-2.5 py-2">
              <div className="h-9 w-9 rounded-xl bg-brand-600 flex items-center justify-center text-white text-sm font-semibold shadow-sm">
                {user?.name?.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-text-tertiary capitalize">
                  {user?.role}
                </p>
              </div>
            </div>
            <button
              onClick={logout}
              className="mt-2 w-full rounded-xl px-2.5 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-surface-tertiary transition-colors text-left font-medium"
            >
              Sign out
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
