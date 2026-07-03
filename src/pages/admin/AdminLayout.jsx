import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { setAdminToken } from "../../api";
import {
  BagIcon,
  DashboardIcon,
  LogOutIcon,
  PackageIcon,
  ReceiptIcon,
} from "../../components/icons";

const links = [
  { to: "/admin", label: "Dashboard", Icon: DashboardIcon, end: true },
  { to: "/admin/products", label: "Products", Icon: PackageIcon },
  { to: "/admin/orders", label: "Orders", Icon: ReceiptIcon },
];

export default function AdminLayout() {
  const navigate = useNavigate();

  function logout() {
    setAdminToken(null);
    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-60 min-h-screen bg-white border-r border-gray-200 p-4 sticky top-0 max-h-screen">
          <div className="flex items-center gap-2 font-bold text-lg px-2 py-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white">
              <BagIcon className="h-[18px] w-[18px]" />
            </span>
            Shop Admin
          </div>
          <nav className="flex-1 space-y-1 mt-2">
            {links.map(({ to, label, Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-100"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
          <button
            onClick={logout}
            className="flex items-center gap-2.5 text-left px-3 py-2 rounded-lg text-sm text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOutIcon className="h-4 w-4" />
            Log out
          </button>
        </aside>

        {/* Main */}
        <div className="flex-1 min-w-0">
          {/* Mobile top nav */}
          <div className="md:hidden flex items-center justify-between bg-white border-b px-4 py-3">
            <span className="flex items-center gap-2 font-bold">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
                <BagIcon className="h-4 w-4" />
              </span>
              Shop Admin
            </span>
            <button onClick={logout} className="flex items-center gap-1.5 text-sm text-red-600">
              <LogOutIcon className="h-4 w-4" />
              Log out
            </button>
          </div>
          <div className="md:hidden flex gap-1 bg-white border-b px-2 py-2 overflow-x-auto">
            {links.map(({ to, label, Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap ${
                    isActive ? "bg-blue-600 text-white" : "text-gray-700 bg-gray-100"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </div>

          <main className="p-4 md:p-8 max-w-5xl mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
