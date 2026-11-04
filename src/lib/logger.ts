const isDev = import.meta.env.DEV;

/**
 * Logger único de la app. En producción no escribe en consola: los errores
 * reales se muestran en la UI mediante estados de error.
 */
export const logger = {
  debug(...args: unknown[]) {
    if (isDev) console.debug(...args);
  },
  info(...args: unknown[]) {
    if (isDev) console.info(...args);
  },
  warn(...args: unknown[]) {
    if (isDev) console.warn(...args);
  },
  error(...args: unknown[]) {
    if (isDev) console.error(...args);
  },
};
