// Scaffolding: stands in for the request that stores one setting. Replace it
// with your own API call.
//
// The first save of a session fails, every later one succeeds. That way anyone
// trying the example sees the rollback and the "Try again" toast once, and the
// retry then works. A random failure rate would hide the behaviour from most
// visitors.
let hasFailed = false;

export const saveSetting = (key: string, value: unknown): Promise<void> =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!hasFailed) {
        hasFailed = true;
        reject(new Error(`Could not save ${key}=${String(value)}`));
      } else {
        resolve();
      }
    }, 600);
  });
