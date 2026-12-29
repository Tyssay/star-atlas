type Plain<T> = T extends bigint
  ? string
  : T extends Date
    ? string
    : T extends (...args: never[]) => unknown
      ? T
      : T extends readonly (infer U)[]
        ? Plain<U>[]
        : T extends object
          ? { [K in keyof T]: Plain<T[K]> }
          : T;

export function toPlain<T>(value: T): Plain<T> {
  return JSON.parse(
    JSON.stringify(value, (_key, item) => (typeof item === "bigint" ? item.toString() : item))
  ) as Plain<T>;
}
