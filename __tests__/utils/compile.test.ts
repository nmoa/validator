import { jest } from '@jest/globals'
import fs from 'fs'
import path from 'path'
import * as compile from '../../src/utils/compile.js'
import { loadTemplateHelpers } from '../../src/utils/helpers.js'

const template = fs.readFileSync(
  '__fixtures__/example/success.mustache',
  'utf8'
)
const compiledTemplate = fs
  .readFileSync('__fixtures__/example/compiled-success.md', 'utf8')
  .trim()
const parsedIssue = JSON.parse(
  fs.readFileSync('__fixtures__/example/parsed-issue.json', 'utf8')
)

describe('compileTemplate()', () => {
  afterEach(() => {
    jest.resetAllMocks()
    jest.restoreAllMocks()
  })

  it('Compiles the template', async () => {
    const readFileSyncSpy = jest
      .spyOn(fs, 'readFileSync')
      .mockReturnValueOnce(template)

    const result = compile.compileTemplate(
      `${process.cwd()}/.github/validator/success.mustache`,
      {
        issue: parsedIssue
      }
    )

    expect(result).toEqual(compiledTemplate)

    readFileSyncSpy.mockRestore()
  })

  it('Compiles templates with custom helpers', async () => {
    const workspace = path.resolve('__fixtures__/helpers')
    const result = compile.compileTemplate(
      `${workspace}/.github/validator/success.mustache`,
      {
        issue: {
          details: 'line one\nline two',
          title: 'new thing'
        }
      },
      await loadTemplateHelpers(workspace)
    )

    expect(result).toEqual('Title: NEW THING\nDetails: line one<br>line two')
  })

  it('Throws when a custom helper conflicts with a built-in helper', () => {
    const readFileSyncSpy = jest
      .spyOn(fs, 'readFileSync')
      .mockReturnValueOnce(template)

    expect(() =>
      compile.compileTemplate(
        `${process.cwd()}/.github/validator/success.mustache`,
        {
          issue: parsedIssue
        },
        {
          newlines: () => 'custom'
        }
      )
    ).toThrow("Custom helper 'newlines' conflicts with a built-in helper")

    readFileSyncSpy.mockRestore()
  })
})
