export function DashboardPage() {
  return (
    <section>
      <p className="text-sm font-medium text-slate-500">Panel principal</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight">Bienvenido a tu proyecto</h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        Esta es una pantalla inicial. Reemplazala por el dashboard y los módulos del cliente.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {["Módulo 1", "Módulo 2", "Módulo 3", "Módulo 4"].map((item) => (
          <article key={item} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{item}</p>
            <p className="mt-2 text-2xl font-semibold">Configurar</p>
          </article>
        ))}
      </div>
    </section>
  );
}
