// Almacén en memoria para el access token.
// Se pierde al recargar la pestaña. Para producción, definir con el backend
// un flujo de refresh token mediante cookie HttpOnly + Secure + SameSite.
let accessToken: string | null = null;

export const tokenStore = {
  get: () => accessToken,
  set: (token: string | null) => {
    accessToken = token;
  },
  clear: () => {
    accessToken = null;
  },
};
