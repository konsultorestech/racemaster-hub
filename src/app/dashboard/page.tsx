import { currentUser } from "@clerk/nextjs/server";

// Pagina protegida: el middleware ya rechazo a usuarios sin sesion,
// asi que aqui currentUser() siempre devolvera datos.
export default async function DashboardPage() {
  const user = await currentUser();

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
      <p className="text-sm text-gray-500 mb-8">
        Esta pagina solo es accesible si has iniciado sesion.
      </p>

      <section className="border rounded-lg p-6 space-y-3">
        <h2 className="font-semibold text-lg">Datos del usuario</h2>
        <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
          <dt className="text-gray-500">ID</dt>
          <dd className="font-mono break-all">{user?.id}</dd>

          <dt className="text-gray-500">Nombre</dt>
          <dd>
            {user?.firstName} {user?.lastName}
          </dd>

          <dt className="text-gray-500">Email</dt>
          <dd>{user?.emailAddresses[0]?.emailAddress}</dd>

          <dt className="text-gray-500">Creado</dt>
          <dd>
            {user?.createdAt
              ? new Date(user.createdAt).toLocaleString("es-ES")
              : "—"}
          </dd>
        </dl>
      </section>
    </div>
  );
}
