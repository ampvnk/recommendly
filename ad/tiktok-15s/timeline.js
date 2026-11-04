// The one clock both the picture and the sound read, so a hit lands on its frame.
// 120 BPM: a beat is 0.5s. Everything that matters falls on one.
globalThis.TL = (() => {
  const MESSAGES = [
    'you HAVE to watch this', 'watch severance!!', 'that book i told u about',
    'the place from yesterday 🍕', 'ok but seriously watch it', 'wait which podcast',
    'lol', 'did u play it yet??', 'scroll up, i sent it', 'send me that again',
    'what was it called', 'omg', 'link?', 'which one', 'you HAVE to hear this',
  ]
  // The chat speeds up until nobody could keep track of it.
  let at = 2.55, gap = 0.3
  const bubbles = MESSAGES.map(text => {
    const b = { text, t: at }
    at += gap
    gap = Math.max(0.07, gap * 0.88)
    return b
  })
  return {
    duration: 15, fps: 30, bubbles,
    words: [[0, 'watch', 'this.', 'movies'], [0.5, 'read', 'this.', 'books'], [1, 'play', 'this.', 'games'],
            [1.5, 'hear', 'this.', 'music'], [2, 'go', 'there.', 'places']],
    typed: { start: 7.1, end: 7.6, text: 'yourname' },
    free: 7.65, places: [8.1, 8.4, 8.7], lands: [9.5, 10, 10.5],
    score: { open: 10.95, end: 11.45, close: 11.65, value: 9.4 },
    implode: 5.5, impact: 6, steps: [12.5, 12.75, 13], close: 13.5,
  }
})()
