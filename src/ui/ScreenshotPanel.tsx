import { useEffect, useRef, useState } from 'react'
import type { Box } from '../domain/screenshot'
import { formatPercentSize } from './format'
import type { ScreenshotControls } from './useScreenshot'

const SIDE_NAMES = ['A', 'B', 'C']

const canPaste = typeof navigator.clipboard?.read === 'function'

/** Lets you paste or choose a screenshot with odds, and shows what was read from it. */
export function ScreenshotPanel({ screenshot, read, fail, choose, remove }: ScreenshotControls) {
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const file = [...(event.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'))
      // Pasting text into a field still works as usual.
      if (!file) return
      event.preventDefault()
      read(file)
    }
    document.addEventListener('paste', onPaste)
    return () => document.removeEventListener('paste', onPaste)
  }, [read])

  const paste = async () => {
    try {
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((t) => t.startsWith('image/'))
        if (type) return read(await item.getType(type))
      }
      fail('There is no screenshot on the clipboard. Copy one first, or choose an image.')
    } catch {
      fail('The browser did not allow pasting. Press Ctrl+V, or choose an image.')
    }
  }

  return (
    <section className="screenshot" aria-label="Odds from a screenshot">
      <div className="screenshot-buttons">
        {canPaste && (
          <button type="button" className="button" onClick={paste}>
            Paste screenshot
          </button>
        )}
        <button type="button" className="button" onClick={() => fileInput.current?.click()}>
          Choose image
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0]
            // Makes choosing the same file again count as a change.
            event.target.value = ''
            if (file) read(file)
          }}
        />
        {screenshot.status !== 'none' && (
          <button type="button" className="button" onClick={remove}>
            Remove
          </button>
        )}
      </div>

      <div role="status">
        {screenshot.status === 'reading' && <p>Reading the odds…</p>}
        {screenshot.status === 'failed' && <p className="error">{screenshot.message}</p>}
        {screenshot.status === 'read' && (
          <p>
            {screenshot.bets.length > 1 &&
              `Found ${screenshot.bets.length} bets and picked the one with the highest profit. `}
            Check the odds against your screenshot.
            {screenshot.skipped > 0 &&
              ` ${screenshot.skipped === 1 ? '1 row was' : `${screenshot.skipped} rows were`} skipped, because not all odds could be read.`}
          </p>
        )}
      </div>

      {screenshot.status !== 'none' && screenshot.imageUrl && (
        <Preview
          url={screenshot.imageUrl}
          marked={
            screenshot.status === 'read' ? screenshot.bets[screenshot.chosen]?.box : undefined
          }
        />
      )}

      {screenshot.status === 'read' && screenshot.bets.length > 1 && (
        <fieldset className="bets">
          <legend>Bets in the screenshot, best first</legend>
          {screenshot.bets.map((bet, index) => (
            <label key={index}>
              <input
                type="radio"
                name="bet"
                checked={index === screenshot.chosen}
                onChange={() => choose(index)}
              />
              {bet.odds.map((odds, side) => (
                <span key={side} className="bet-odds">
                  <span className="bet-side">{SIDE_NAMES[side]}</span> {odds}
                </span>
              ))}
              <span className={`bet-percent ${bet.profitRatio < 0 ? 'loss' : 'profit'}`}>
                <span className="visually-hidden">{bet.profitRatio < 0 ? 'Loss' : 'Profit'}</span>{' '}
                {formatPercentSize(bet.profitRatio)}
              </span>
            </label>
          ))}
        </fieldset>
      )}
    </section>
  )
}

/** The screenshot, with a frame around the odds that are used. */
function Preview({ url, marked }: { url: string; marked?: Box | undefined }) {
  const [size, setSize] = useState<{ width: number; height: number }>()
  const frame = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scroller = frame.current?.parentElement?.parentElement
    if (!frame.current || !scroller) return
    // Scrolls inside the preview only, so that the page itself stays where it is.
    scroller.scrollTop =
      frame.current.offsetTop - (scroller.clientHeight - frame.current.offsetHeight) / 2
  }, [marked, size])

  const percent = (part: number, whole: number) => `${(100 * part) / whole}%`
  return (
    <div className="preview">
      <div>
        <img
          src={url}
          alt="Your screenshot"
          onLoad={(event) =>
            setSize({
              width: event.currentTarget.naturalWidth,
              height: event.currentTarget.naturalHeight,
            })
          }
        />
        {marked && size && (
          <div
            ref={frame}
            className="preview-mark"
            style={{
              left: percent(marked.left, size.width),
              top: percent(marked.top, size.height),
              width: percent(marked.right - marked.left, size.width),
              height: percent(marked.bottom - marked.top, size.height),
            }}
          />
        )}
      </div>
    </div>
  )
}
