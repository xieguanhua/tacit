/**
 * Stub for #nuxt-i18n/logger when the module's virtual specifier is not resolved.
 * @see https://github.com/nuxt-modules/i18n/issues/3659
 */
function createLogger() {
  const noop = () => {};
  return {
    warn: noop,
    error: noop,
    info: noop,
    debug: noop,
    log: noop,
    withTag: () => ({ warn: noop, error: noop, info: noop, debug: noop, log: noop }),
  };
}

export { createLogger };
