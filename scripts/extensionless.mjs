// A resolve hook for the tests alone: dist's own imports are written without an extension, as the
// apps' bundlers take them (record 0002), which Node's own loader doesn't; this tries ".js", then a
// folder's "index.js", as a bundler does.
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (error) {
    if (!specifier.startsWith(".") || specifier.endsWith(".js")) throw error;
    try {
      return await next(`${specifier}.js`, context);
    } catch {
      return next(`${specifier}/index.js`, context);
    }
  }
}
