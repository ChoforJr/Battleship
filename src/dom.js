export function requireElement(selector, root = document) {
  const element = root.querySelector(selector);
  if (!element) {
    throw new Error(`Required DOM element "${selector}" was not found.`);
  }
  return element;
}
