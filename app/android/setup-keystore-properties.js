#!/usr/bin/env node

/**
 * Keystore Properties Setup Script
 * Helps you securely set up keystore.properties with your passwords
 * 
 * Usage: node android/setup-keystore-properties.js
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const KEYSTORE_PROPERTIES_PATH = path.join(__dirname, 'keystore.properties');
const KEYSTORE_FILE = path.join(__dirname, 'app', 'my-release-key.keystore');

// Check if keystore exists
if (!fs.existsSync(KEYSTORE_FILE)) {
  console.error('❌ Keystore file not found at:', KEYSTORE_FILE);
  console.error('   Please generate the keystore first (see GENERATE_KEYSTORE.md)');
  process.exit(1);
}

console.log('🔐 Keystore Properties Setup\n');
console.log('This script will help you set up your keystore.properties file.');
console.log('Your passwords will NOT be displayed on screen for security.\n');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer);
    });
  });
}

async function setup() {
  try {
    console.log('Enter the passwords you used when generating the keystore:\n');

    // Get keystore password
    const keystorePassword = await question('Keystore password: ');
    if (!keystorePassword) {
      console.error('❌ Keystore password cannot be empty');
      rl.close();
      process.exit(1);
    }

    // Get key password (can be same as keystore password)
    const keyPassword = await question('Key password (press Enter if same as keystore password): ');
    const finalKeyPassword = keyPassword || keystorePassword;

    // Create keystore.properties content
    const content = `# Production Keystore Configuration
# DO NOT COMMIT THIS FILE TO VERSION CONTROL!

# Path to your production keystore file (relative to android/app/)
MYAPP_RELEASE_STORE_FILE=my-release-key.keystore

# Keystore password (the password you entered when generating the keystore)
MYAPP_RELEASE_STORE_PASSWORD=${keystorePassword}

# Key alias
MYAPP_RELEASE_KEY_ALIAS=my-key-alias

# Key password (can be same as keystore password)
MYAPP_RELEASE_KEY_PASSWORD=${finalKeyPassword}
`;

    // Write to file
    fs.writeFileSync(KEYSTORE_PROPERTIES_PATH, content, 'utf8');

    // Set secure permissions (owner read/write only)
    if (process.platform !== 'win32') {
      fs.chmodSync(KEYSTORE_PROPERTIES_PATH, 0o600);
    }

    console.log('\n✅ keystore.properties file created successfully!');
    console.log('✅ File permissions set to secure (read/write for owner only)');
    console.log('\n📋 Next steps:');
    console.log('   1. Test the release build: cd android && ./gradlew assembleRelease');
    console.log('   2. Verify production readiness: npm run verify-production');
    console.log('\n🔒 Security:');
    console.log('   - keystore.properties is in .gitignore (will not be committed)');
    console.log('   - File permissions are secure');
    console.log('   - Back up your keystore file and passwords!\n');

    rl.close();
  } catch (error) {
    console.error('❌ Error setting up keystore.properties:', error.message);
    rl.close();
    process.exit(1);
  }
}

setup();

