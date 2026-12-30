import { useCallback, useEffect, useRef, useState } from 'react'
import { findBets, rankBets, type RankedBet } from '../domain/screenshot'

export type Screenshot =
  | { status: 'none' }
  | { status: 'reading'; imageUrl: string }
  | { status: 'failed'; imageUrl?: string; message: string }
  | {
      status: 'read'
      imageUrl: string
      /** Best one first. */
      bets: RankedBet[]
      chosen: number
      /** Rows with odds that could not be used. */
      skipped: number
    }

export interface ScreenshotControls {
  screenshot: Screenshot
  read: (file: Blob) => void
  fail: (message: string) => void
  choose: (index: number) => void
  remove: () => void
}

/** Keeps the screenshot in memory only, and hands over the odds of the chosen bet. */
export function useScreenshot(onOdds: (odds: string[]) => void): ScreenshotControls {
  const [screenshot, setScreenshot] = useState<Screenshot>({ status: 'none' })
  const running = useRef<AbortController>(undefined)
  const { imageUrl } = screenshot.status === 'none' ? {} : screenshot

  useEffect(() => {
    if (imageUrl) return () => URL.revokeObjectURL(imageUrl)
  }, [imageUrl])

  const read = useCallback(
    async (file: Blob) => {
      running.current?.abort()
      const controller = new AbortController()
      running.current = controller
      const url = URL.createObjectURL(file)
      setScreenshot({ status: 'reading', imageUrl: url })
      try {
        const { readScreenshot } = await import('./readScreenshot')
        const { bets, skipped } = findBets(await readScreenshot(file, controller.signal))
        if (controller.signal.aborted) return
        const ranked = rankBets(bets)
        const best = ranked[0]
        if (!best) {
          setScreenshot({
            status: 'failed',
            imageUrl: url,
            message:
              'No bet found. The odds of a bet must be next to each other, two or three in a row. Try a sharper screenshot of only the odds.',
          })
          return
        }
        setScreenshot({ status: 'read', imageUrl: url, bets: ranked, chosen: 0, skipped })
        onOdds(best.odds)
      } catch (error) {
        if (controller.signal.aborted) return
        console.error(error)
        setScreenshot({
          status: 'failed',
          imageUrl: url,
          message: 'The screenshot could not be read. Check your connection and try again.',
        })
      }
    },
    [onOdds],
  )

  const fail = useCallback((message: string) => {
    running.current?.abort()
    setScreenshot({ status: 'failed', message })
  }, [])

  const choose = (index: number) => {
    if (screenshot.status !== 'read') return
    const bet = screenshot.bets[index]
    if (!bet) return
    setScreenshot({ ...screenshot, chosen: index })
    onOdds(bet.odds)
  }

  const remove = () => {
    running.current?.abort()
    setScreenshot({ status: 'none' })
  }

  return { screenshot, read, fail, choose, remove }
}
