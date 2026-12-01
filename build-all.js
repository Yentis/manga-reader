import exec from 'node:child_process'
import fs from 'node:fs/promises'
import 'dotenv/config'

async function main() {
  const output = './dist/output'
  await fs.mkdir(output, { recursive: true })

  await buildAndroid(output)
  await buildElectron(output)
}

/**
 * @param output {string}
 * @returns {Promise<void>}
 */
async function buildAndroid(output) {
  exec.execSync('yarn run build:android')
  exec.execSync(`yarn run sign:android ${process.env.KEYSTORE_PASSWORD}`)

  const androidPath = './dist/capacitor/android/apk/release'
  await fs.rename(`${androidPath}/app-release-unsigned.apk`, `${output}/manga-reader.apk`)
}

/**
 * @param output {string}
 * @returns {Promise<void>}
 */
async function buildElectron(output) {
  exec.execSync('yarn run build:electron')

  const inputName = 'Manga Reader-win32-x64'
  const outputName = 'Manga Reader'
  const electronPath = './dist/electron/Packaged'

  exec.execSync(`7z a "${output}/${inputName}.zip" "${electronPath}/${inputName}"`)
  exec.execSync(`7z rn "${output}/${inputName}.zip" "${inputName}" "${outputName}"`)
}

main().catch((error) => {
  console.error('Copy failed:', error)
  process.exitCode = 1
})
