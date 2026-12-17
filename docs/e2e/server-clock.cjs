// Preloaded into the docs server (see playwright.config.ts). Moves its clock to
// `E2E_TODAY`, from where it keeps running.
const RealDate = Date;
const offset = Date.parse(process.env.E2E_TODAY) - RealDate.now();
const now = () => RealDate.now() + offset;

globalThis.Date = new Proxy(RealDate, {
  apply: () => new RealDate(now()).toString(),
  construct: (target, args, newTarget) =>
    Reflect.construct(target, args.length ? args : [now()], newTarget),
  get: (target, key) => (key === 'now' ? now : Reflect.get(target, key)),
});
