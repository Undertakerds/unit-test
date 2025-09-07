import { setupEventDelegation } from '../main'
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

describe('#3 setupEventDelegation', () => {
  it('should log trimmed text when clicking an <li> inside the target list', () => {
    document.body.innerHTML = `
      <ul id="list">
        <li>   Item A   </li>
        <li>Item B</li>
      </ul>
    `
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    setupEventDelegation('#list')

    const list = document.getElementById('list')
    const items = list.querySelectorAll('li')
    items[0].click()

    expect(logSpy).toHaveBeenCalledTimes(1)
    expect(logSpy).toHaveBeenCalledWith('Item clicked: Item A')
  })

  it('should not log when clicking a nested element inside <li> (non-LI target)', () => {
    document.body.innerHTML = `
      <ul id="list">
        <li><span>Inner</span></li>
      </ul>
    `
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    setupEventDelegation('#list')

    const span = document.querySelector('#list li span')
    span.click() // event.target will be SPAN, not LI

    expect(logSpy).not.toHaveBeenCalled()
  })

  it('should log on every click across multiple items', () => {
    document.body.innerHTML = `
      <ul id="list">
        <li>First</li>
        <li>Second</li>
        <li>Third</li>
      </ul>
    `
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    setupEventDelegation('#list')

    const items = document.querySelectorAll('#list li')
    items[0].click()
    items[1].click()
    items[2].click()

    expect(logSpy).toHaveBeenCalledTimes(3)
    expect(logSpy).toHaveBeenNthCalledWith(1, 'Item clicked: First')
    expect(logSpy).toHaveBeenNthCalledWith(2, 'Item clicked: Second')
    expect(logSpy).toHaveBeenNthCalledWith(3, 'Item clicked: Third')
  })

  it('should accumulate handlers when called twice (duplicate registrations)', () => {
    document.body.innerHTML = `
      <ul id="list">
        <li>Dup</li>
      </ul>
    `
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    setupEventDelegation('#list')
    setupEventDelegation('#list')

    const item = document.querySelector('#list li')
    item.click()

    expect(logSpy).toHaveBeenCalledTimes(2)
    expect(logSpy).toHaveBeenNthCalledWith(1, 'Item clicked: Dup')
    expect(logSpy).toHaveBeenNthCalledWith(2, 'Item clicked: Dup')
  })

  it('should not log when clicking <li> in a different list', () => {
    document.body.innerHTML = `
      <ul id="target">
        <li>Target</li>
      </ul>
      <ul id="other">
        <li>Other</li>
      </ul>
    `
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

    setupEventDelegation('#target')

    const otherItem = document.querySelector('#other li')
    otherItem.click()

    expect(logSpy).not.toHaveBeenCalled()
  })
})
