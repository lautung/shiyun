export function findScripts(html) {
  return [...html.matchAll(/<script\b([^>]*)>[\s\S]*?<\/script\b[^>]*>/gi)];
}
