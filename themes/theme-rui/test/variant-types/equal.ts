export type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;
export type Expect<T extends true> = T;

/**
 * The literal members of an open prop type such as
 * `keyof ButtonVariants | (string & {})`. Do not wrap the prop in
 * `NonNullable`: its `T & {}` folds the literals into `string`.
 */
export type Literals<T> = T extends string
  ? string extends T
    ? never
    : T
  : never;
