import { displayWidth } from './width.js'

/**
 * @module padding
 */

class Padding {
  constructor (padding) {
    this.left = padding.left
    this.right = padding.right
  }

  length () {
    return displayWidth(this.left) + displayWidth(this.right)
  }
}

export default Padding
