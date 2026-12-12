// Settles once the 3D villa has loaded (or failed), so the film can wait for it.
export const villaReady = Promise.withResolvers ? Promise.withResolvers() : (() => {
  const d = {}
  d.promise = new Promise((resolve) => (d.resolve = resolve))
  return d
})()
