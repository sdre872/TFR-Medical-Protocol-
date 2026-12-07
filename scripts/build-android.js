// Starts an EAS cloud build of the Android APK (preview profile).
// Sets EAS_NO_VCS so the build works on computers without Git, and works
// the same in Windows Command Prompt, PowerShell and macOS/Linux shells.
// Usage: npm run build:android   (extra args are passed through to eas build)
const { spawnSync } = require('child_process');

const args = ['--yes', 'eas-cli@latest', 'build', '-p', 'android', '--profile', 'preview', ...process.argv.slice(2)];
const result = spawnSync('npx', args, {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, EAS_NO_VCS: '1' },
});
process.exit(result.status ?? 1);
