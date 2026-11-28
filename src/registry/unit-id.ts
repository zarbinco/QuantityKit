const canonicalUnitIdPattern =
  /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*\.[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u

export function isCanonicalUnitId(value: unknown): boolean {
  return typeof value === 'string' && canonicalUnitIdPattern.test(value)
}
