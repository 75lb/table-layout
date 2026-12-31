import { strict as a } from 'assert'
import Table from 'table-layout'

const [test, only, skip] = [new Map(), new Map(), new Map()]
const padding = { left: '|', right: '|' }

test.set('align columns by display width, including coloured text', function () {
  const table = new Table([
    { name: 'abc', n: 1 },
    { name: '東京', n: 2 },
    { name: '\u001b[31m中\u001b[0m', n: 3 },
    { name: 'e\u0301', n: 4 },
    { name: '👩🏽‍🔬', n: 5 },
    { name: '🇹🇼', n: 6 },
    { name: '✈️', n: 7 }
  ], { padding })

  a.deepEqual(table.renderLines(), [
    '|abc ||1|',
    '|東京||2|',
    '|\u001b[31m中\u001b[0m  ||3|',
    '|e\u0301   ||4|',
    '|👩🏽‍🔬  ||5|',
    '|🇹🇼  ||6|',
    '|✈️  ||7|'
  ])
  a.equal(table.columns.get('name').minContentWidth, 4)
})

test.set('wrap words by their visible width', function () {
  const table = new Table([{ word: '中国 日本' }, { word: 'e\u0301 e\u0301 e\u0301' }], {
    padding, columns: [{ name: 'word', width: 7 }]
  })
  a.deepEqual(table.renderLines(), ['|中国 |', '|日本 |', '|e\u0301 e\u0301 e\u0301|'])
})

test.set('break long words between whole characters and keep colour codes intact', function () {
  const table = new Table([{ word: '\u001b[31m東👩🏽‍🔬e\u0301京\u001b[0m' }], {
    padding, break: true, columns: [{ name: 'word', width: 5 }]
  })
  a.deepEqual(table.getLines(), [['\u001b[31m東'], ['👩🏽‍🔬e\u0301'], ['京\u001b[0m']])
})

test.set('count the width of padding and keep wide characters in narrow columns', function () {
  const table = new Table([{ x: '中文' }], {
    padding: { left: '「', right: '」' }, columns: [{ name: 'x', width: 5, break: true }]
  })
  a.deepEqual(table.renderLines(), ['「中」', '「文」'])
})

test.set('keep whitespace, empty lines and explicit line breaks', function () {
  const table = new Table([{ x: ' 中 \r\n\n A ' }], { noTrim: true })
  a.deepEqual(table.getLines(), [[' 中 '], [''], [' A ']])
})

test.set('respect noWrap even when given a narrow width', function () {
  const table = new Table([{ x: '東京 北京' }], {
    noWrap: true, columns: [{ name: 'x', width: 4 }]
  })
  a.deepEqual(table.getLines(), [['東京 北京']])
})

test.set('keep unbreakable words when a column opts out of word breaking', function () {
  const table = new Table([{ x: '東京', y: '東京' }], {
    break: true, columns: [{ name: 'x', width: 4 }, { name: 'y', width: 4, break: false }]
  })
  a.deepEqual(table.getLines(), [['東', '東京'], ['京', '']])
})

test.set('preserve colour codes and text even when padding leaves no room', function () {
  const table = new Table([{ x: '\u001b[32mabc\u001b[0m', y: 'de' }], {
    break: true, columns: [{ name: 'x', width: 4 }, { name: 'y', width: 2 }]
  })
  a.deepEqual(table.getLines(), [['\u001b[32mab', 'd'], ['c\u001b[0m', 'e']])
})

test.set('keep colour changes with the character at a line boundary', function () {
  const red = '\u001b[31m中\u001b[0m'
  const table = new Table([{ x: 'ab' + red + 'cd' }], { break: true, maxWidth: 4 })
  a.deepEqual(table.getLines(), [['ab'], [red], ['cd']])
})

test.set('fit the mixed Chinese and English description from issue 4', function () {
  const text = '基于gulp和browserify的项目构建工具'
  const table = new Table([{ x: text }, { x: 'abc' }], { padding })
  a.deepEqual(table.renderLines(), ['|' + text + '|', '|abc' + ' '.repeat(31) + '|'])
})

export { test, only, skip }
