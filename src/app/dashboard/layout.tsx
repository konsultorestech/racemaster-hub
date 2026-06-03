import Link from "next/link";
import { Calendar, ClipboardList, Home, User } from "lucide-react";

// Layout privado: lo usan todas las paginas bajo /dashboard.
// El middleware ya garantiza que solo entran usuarios autenticados.

const navItems = [
  { href: "/dashboard", label: "Resumen", icon: Home },
  { href: "/dashboard/eventos", label: "Eventos", icon: Calendar },
  { href: "/dashboard/inscripciones", label: "Inscripciones", icon: ClipboardList },
  { href: "/dashboard/perfil", label: "Perfil", icon: User },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-65px)]">
      {/* Sidebar */}
      <aside className="lg:w-60 lg:min-h-full border-b lg:border-b-0 lg:border-r bg-zinc-50/50">
        <nav className="flex lg:flex-col gap-1 p-3 overflow-x-auto">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-zinc-700 hover:bg-zinc-100 transition-colors whitespace-nowrap"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
