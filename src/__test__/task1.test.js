import { handleButtonClick } from '../main'
import { JSDOM } from 'jsdom'

let dom

beforeEach(() => {
  dom = new JSDOM(`<!DOCTYPE html><html><body></body></html>`)
  global.window = dom.window
  global.document = dom.window.document
})

afterEach(() => {
  vi.restoreAllMocks()
  if (dom?.window?.close) dom.window.close()
  // Clean globals
  // @ts-ignore
  delete global.window
  // @ts-ignore
  delete global.document
})

describe('#1 handleButtonClick', () => {
  it('should not log when element with given id is not found', () => {
    document.body.innerHTML = `<button id="btn"></button>`
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    handleButtonClick('missing', 'Hello')

    const btn = document.getElementById('btn')
    btn.click()

    expect(logSpy).not.toHaveBeenCalled()
  })

  it('should log provided message on button click', () => {
    document.body.innerHTML = `<button id="myBtn"></button>`
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    handleButtonClick('myBtn', 'Button clicked!')

    const btn = document.getElementById('myBtn')
    btn.click()

    expect(logSpy).toHaveBeenCalledTimes(1)
    expect(logSpy).toHaveBeenCalledWith('Button clicked!')
  })

  it('should log on every click (multiple clicks)', () => {
    document.body.innerHTML = `<button id="multi"></button>`
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    handleButtonClick('multi', 'Multi')

    const btn = document.getElementById('multi')
    btn.click()
    btn.click()
    btn.click()

    expect(logSpy).toHaveBeenCalledTimes(3)
    expect(logSpy).toHaveBeenNthCalledWith(1, 'Multi')
    expect(logSpy).toHaveBeenNthCalledWith(2, 'Multi')
    expect(logSpy).toHaveBeenNthCalledWith(3, 'Multi')
  })

  it('should only respond to clicks on the targeted element', () => {
    document.body.innerHTML = `
      <button id="target"></button>
      <button id="other"></button>
    `
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    handleButtonClick('target', 'Only me')

    const other = document.getElementById('other')
    other.click()

    expect(logSpy).not.toHaveBeenCalled()

    const target = document.getElementById('target')
    target.click()

    expect(logSpy).toHaveBeenCalledTimes(1)
    expect(logSpy).toHaveBeenCalledWith('Only me')
  })

  it('should add an additional listener if called twice (duplicate handlers)', () => {
    document.body.innerHTML = `<button id="dup"></button>`
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    handleButtonClick('dup', 'Twice')
    handleButtonClick('dup', 'Twice')

    const btn = document.getElementById('dup')
    btn.click()

    expect(logSpy).toHaveBeenCalledTimes(2)
    expect(logSpy).toHaveBeenNthCalledWith(1, 'Twice')
    expect(logSpy).toHaveBeenNthCalledWith(2, 'Twice')
  })
})
