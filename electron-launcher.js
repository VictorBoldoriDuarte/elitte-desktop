// Spawns Electron with ELECTRON_RUN_AS_NODE forcibly removed from the environment.
// This prevents the bug where Electron runs as plain Node.js when that variable is set.
const { spawn } = require('child_process');
const electronPath = require('electron');

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

const child = spawn(electronPath, ['.'], { env, stdio: 'inherit' });
child.on('close', (code) => process.exit(code ?? 0));
