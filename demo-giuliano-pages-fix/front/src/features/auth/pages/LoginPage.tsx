
import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/AuthContext";
import { apiClient } from "@/api/axiosConfig";

export function LoginPage() {
  const { isAuthenticated, signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email || !password) {
      toast.error("Completá email y contraseña");
      return;
    }

    try {
      setLoading(true);

      const { data } = await apiClient.post<{ token: string }>(
        "/authenticate",
        {
          username: email,
          password,
        }
      );

      signIn(data.token);

      toast.success("¡Bienvenido!");
    } catch (error) {
      console.error("Error de autenticación:", error);
      toast.error("Usuario o contraseña incorrectos");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
      >
        <p className="mb-1 text-sm font-semibold text-slate-500">NUVIO</p>

        <h1 className="mb-6 text-2xl font-bold">Iniciar sesión</h1>

        <label className="mb-1 block text-sm font-medium" htmlFor="email">
          Email
        </label>

        <input
          id="email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
        />

        <label className="mb-1 block text-sm font-medium" htmlFor="password">
          Contraseña
        </label>

        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-5 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-slate-900 px-4 py-2.5 font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? "Ingresando..." : "Ingresar"}
        </button>

        <p className="mt-4 text-xs leading-5 text-slate-500">
          Acceso al sistema de gestión.
        </p>
      </form>
    </div>
  );
}
