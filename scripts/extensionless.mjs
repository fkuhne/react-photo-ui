// A resolve hook for the tests alone: dist's own imports are written without an extension, as the
// apps' bundlers take them (record 0002), which Node's own loader doesn't; this tries ".js".
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (error) {
    if (specifier.startsWith(".") && !specifier.endsWith(".js")) return next(`${specifier}.js`, context);
    throw error;
  }
}
