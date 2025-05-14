const { spawn } = require('child_process');
const path = require('path');

// Function to run a script
const runScript = (scriptName, args = []) => {
  return new Promise((resolve, reject) => {
    console.log(`\n=== Running ${scriptName} ===\n`);
    
    const scriptPath = path.join(__dirname, scriptName);
    const child = spawn('node', [scriptPath, ...args], { stdio: 'inherit' });
    
    child.on('close', (code) => {
      if (code === 0) {
        console.log(`\n=== ${scriptName} completed successfully ===\n`);
        resolve();
      } else {
        console.error(`\n=== ${scriptName} failed with code ${code} ===\n`);
        reject(new Error(`Script ${scriptName} failed with code ${code}`));
      }
    });
    
    child.on('error', (err) => {
      console.error(`\n=== Error executing ${scriptName}: ${err.message} ===\n`);
      reject(err);
    });
  });
};

// Main function to run all scripts
const runAllScripts = async () => {
  try {
    // Check if force flag is provided
    const forceFlag = process.argv.includes('--force') ? ['--force'] : [];
    
    // Run scripts in sequence
    await runScript('addSampleHalls.js', forceFlag);
    await runScript('addSampleStaff.js', forceFlag);
    await runScript('addSampleCourses.js', forceFlag);
    
    console.log('\n=== All sample data added successfully ===\n');
  } catch (error) {
    console.error(`\n=== Error adding sample data: ${error.message} ===\n`);
    process.exit(1);
  }
};

// Run the function
runAllScripts();
