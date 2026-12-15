import { config } from '../config.js'

export function displayBanner() {
  console.log(`\n=== ${config.appName} ===`)
}
