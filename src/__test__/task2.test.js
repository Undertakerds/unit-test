import { trackMousePosition } from '../main'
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

describe('#2 trackMousePosition', () => {
  it('should not log anything before any mousemove event', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    trackMousePosition()

    expect(logSpy).not.toHaveBeenCalled()
  })

  it('should log correct coordinates on mousemove', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    trackMousePosition()

    const evt = new dom.window.MouseEvent('mousemove', {
      clientX: 42,
      clientY: 24,
      bubbles: true
    })
    document.dispatchEvent(evt)

    expect(logSpy).toHaveBeenCalledTimes(1)
    expect(logSpy).toHaveBeenCalledWith('Mouse X: 42, Mouse Y: 24')
  })

  it('should log on every mousemove (multiple events)', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    trackMousePosition()

    const e1 = new dom.window.MouseEvent('mousemove', { clientX: 1, clientY: 2, bubbles: true })
    const e2 = new dom.window.MouseEvent('mousemove', { clientX: 3, clientY: 4, bubbles: true })
    const e3 = new dom.window.MouseEvent('mousemove', { clientX: 5, clientY: 6, bubbles: true })

    document.dispatchEvent(e1)
    document.dispatchEvent(e2)
    document.dispatchEvent(e3)

    expect(logSpy).toHaveBeenCalledTimes(3)
    expect(logSpy).toHaveBeenNthCalledWith(1, 'Mouse X: 1, Mouse Y: 2')
    expect(logSpy).toHaveBeenNthCalledWith(2, 'Mouse X: 3, Mouse Y: 4')
    expect(logSpy).toHaveBeenNthCalledWith(3, 'Mouse X: 5, Mouse Y: 6')
  })

  it('should accumulate handlers when called twice (duplicate registrations)', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    trackMousePosition()
    trackMousePosition()

    const evt = new dom.window.MouseEvent('mousemove', { clientX: 10, clientY: 20, bubbles: true })
    document.dispatchEvent(evt)

    expect(logSpy).toHaveBeenCalledTimes(2)
    expect(logSpy).toHaveBeenNthCalledWith(1, 'Mouse X: 10, Mouse Y: 20')
    expect(logSpy).toHaveBeenNthCalledWith(2, 'Mouse X: 10, Mouse Y: 20')
  })

  it('should not log for unrelated events (e.g., click)', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    trackMousePosition()

    const click = new dom.window.MouseEvent('click', { bubbles: true })
    document.dispatchEvent(click)

    expect(logSpy).not.toHaveBeenCalled()
  })
})
