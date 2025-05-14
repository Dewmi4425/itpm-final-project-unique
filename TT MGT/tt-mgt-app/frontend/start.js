const { spawn } = require('child_process');
const path = require('path');

// Get the current directory
const currentDir = __dirname;
console.log('Current directory:', currentDir);

// Run react-scripts start
const reactScripts = spawn('npx', ['react-scripts', 'start'], {
  cwd: currentDir,
  stdio: 'inherit',
  shell: true
});

reactScripts.on('error', (error) => {
  console.error('Error starting the application:', error);
});

reactScripts.on('close', (code) => {
  console.log(`Child process exited with code ${code}`);
});
