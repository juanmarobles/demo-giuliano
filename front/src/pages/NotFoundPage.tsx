import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-20 text-center">
      <p className="text-sm font-semibold text-slate-500">404</p>
      <h1 className="mt-2 text-3xl font-bold">Página no encontrada</h1>
      <Link to="/" className="mt-6 inline-block text-sm font-medium underline">Volver al inicio</Link>
    </div>
  );
}
