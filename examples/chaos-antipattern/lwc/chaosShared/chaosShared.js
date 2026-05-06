// ANTIPATTERN — slide 5 / chaos.
// Shared utility module with global mutable state. Don't.
//
// What's wrong:
// - `cache` is a module-level mutable object with no invalidation strategy.
// - Different components mutate it from anywhere.
// - It pretends to be a "service module" but no contract is documented.
// - In Locker, modules are namespace-scoped — this looks shared but isn't always.

export const cache = {};

export function setAccount(accountId, data) {
  cache[accountId] = data;
  window.dispatchEvent(
    new CustomEvent('account-updated', { detail: { accountId, data } })
  );
}

export function getAccount(accountId) {
  return cache[accountId];
}

export function clearAccount(accountId) {
  delete cache[accountId];
}
