import isFullwidth from 'is-fullwidth-code-point'
import { isEmojiPresentation } from 'unicode-segmenter/emoji'
import { splitGraphemes } from 'unicode-segmenter/grapheme'
import wrap from 'wordwrapjs'
import * as ansi from './ansi.js'

const nonAscii = /[^\p{ASCII}]/u

function characterWidth (character) {
  if (/^[\p{Mark}\p{Default_Ignorable_Code_Point}]/u.test(character)) return 0
  const first = character.codePointAt(0)
  if (isEmojiPresentation(first) || /[\p{Emoji_Modifier}\uFE0F\u20E3]/u.test(character)) return 2
  return isFullwidth(first) ? 2 : 1
}

function displayWidth (value = '') {
  if (/^[ -~]*$/.test(value)) return value.length
  const text = ansi.remove(value)
  if (!nonAscii.test(text)) return text.length
  let width = 0
  for (const character of splitGraphemes(text)) width += characterWidth(character)
  return width
}

function wrapLines (value, options) {
  // wordwrapjs measures and splits by UTF-16 code units. Keep its fast path
  // for ASCII and reuse its word boundaries for other text.
  const safeToSplit = !options.break || (options.width >= 1 && !ansi.has(value))
  if (safeToSplit && !nonAscii.test(value)) return wrap.lines(value, options)
  const trim = text => options.noTrim ? text : text.trim()

  return value.split(/\r?\n/).flatMap(line => {
    const lines = []
    let current = ''
    let used = 0

    function finish () {
      const text = trim(current)
      if (text) lines.push(text)
      current = ''
      used = 0
    }

    function append (text, width) {
      if (used && width && used + width > options.width) finish()
      current += text
      used += width
    }

    for (const word of wrap.getChunks(trim(line))) {
      const width = displayWidth(word)
      if (options.break && width > options.width) {
        finish()
        let prefix = ''
        for (const part of ansi.split(word)) {
          if (part.startsWith('\u001b')) {
            // Keep colour changes with the next character and resets with the last.
            prefix += part
            if (['\u001b[m', '\u001b[0m', '\u001b[39m', '\u001b[49m'].includes(part)) {
              append(prefix, 0)
              prefix = ''
            }
          } else {
            for (const character of splitGraphemes(part)) {
              append(prefix + character, characterWidth(character))
              prefix = ''
            }
          }
        }
        append(prefix, 0)
      } else {
        append(word, width)
      }
    }
    finish()
    return lines.length ? lines : ['']
  })
}

export { characterWidth, displayWidth, wrapLines }
