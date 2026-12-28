/** Irama bersama avatar dan layar: mengetik beberapa detik, lalu menoleh sebentar. */
const CYCLE = 12
const TYPING = 9

export function isTyping(time: number) {
  return time % CYCLE < TYPING
}

/** Total detik yang dipakai mengetik; kode di monitor hanya bertambah saat jari bergerak. */
export function typedSeconds(time: number) {
  return Math.floor(time / CYCLE) * TYPING + Math.min(time % CYCLE, TYPING)
}
