import path from 'path'
import { loadTemplateHelpers } from '../../src/utils/helpers.js'

describe('loadTemplateHelpers()', () => {
  it('Loads helpers from validator config', async () => {
    const helpers = await loadTemplateHelpers(
      path.resolve('__fixtures__/helpers')
    )

    expect(helpers.uppercase('hello')).toBe('HELLO')
  })

  it('Throws when a helper does not export a function', async () => {
    await expect(
      loadTemplateHelpers(path.resolve('__fixtures__/invalid-helper'))
    ).rejects.toThrow(
      "Helper 'broken' must export a default function from 'broken.js'"
    )
  })
})
