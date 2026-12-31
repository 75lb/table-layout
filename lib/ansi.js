/**
 * @module ansi
 */

const ansiEscapeSequence = /(\u001b.*?m)/g // eslint-disable-line no-control-regex

function remove (input) {
  return input.replace(ansiEscapeSequence, '')
}

function has (input) {
  return input.includes('\u001b')
}

function split (input) {
  return input.split(ansiEscapeSequence)
}

export { remove, has, split }
