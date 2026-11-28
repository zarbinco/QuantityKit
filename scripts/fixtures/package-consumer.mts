import * as quantityKit from '@zarbinco/quantity-kit'
import type {
  ExternalUnitId,
  QuantityKit,
  QuantityKitConfigurationErrorCode,
  QuantityKitOptions,
} from '@zarbinco/quantity-kit'

const { QuantityKitConfigurationError, createQuantityKit, isCanonicalUnitId } =
  quantityKit

if (
  Object.keys(quantityKit).sort().join(',') !==
  'QuantityKitConfigurationError,createQuantityKit,isCanonicalUnitId'
) {
  throw new Error('The package exports differ from the public API.')
}

const externalId: ExternalUnitId = 25
const options: QuantityKitOptions = {
  unitAliases: [[externalId, 'mass.kilogram']],
}
const instance: QuantityKit = createQuantityKit(options)
const canonicalId: string | undefined = instance.getUnitAlias(externalId)

if (
  instance.locale !== 'en-US' ||
  canonicalId !== 'mass.kilogram' ||
  !isCanonicalUnitId(canonicalId) ||
  instance.getUnitAlias('25') !== undefined
) {
  throw new Error(
    'The package entry point did not resolve the configured unit alias.',
  )
}

const expectedCode: QuantityKitConfigurationErrorCode = 'INVALID_LOCALE'
try {
  createQuantityKit({ locale: 'fa_IR' })
  throw new Error('Invalid locale configuration was accepted.')
} catch (error) {
  if (
    !(error instanceof QuantityKitConfigurationError) ||
    error.code !== expectedCode
  ) {
    throw error
  }
}

for (const subpath of ['dist/index.js', 'alpine']) {
  try {
    await import(`@zarbinco/quantity-kit/${subpath}`)
    throw new Error(`The package unexpectedly exports ${subpath}.`)
  } catch (error) {
    if (
      typeof error !== 'object' ||
      error === null ||
      !('code' in error) ||
      error.code !== 'ERR_PACKAGE_PATH_NOT_EXPORTED'
    ) {
      throw error
    }
  }
}
