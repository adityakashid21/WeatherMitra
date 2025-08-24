const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying React Native Vector Icons setup...');

// Check if fonts.gradle exists
const fontsGradlePath = path.join('node_modules', 'react-native-vector-icons', 'fonts.gradle');
const androidAppBuildGradlePath = path.join('android', 'app', 'build.gradle');

console.log('\n📋 Checking required files:');
console.log(`- ${fontsGradlePath}: ${fs.existsSync(fontsGradlePath) ? '✅ Found' : '❌ Missing'}`);
console.log(`- ${androidAppBuildGradlePath}: ${fs.existsSync(androidAppBuildGradlePath) ? '✅ Found' : '❌ Missing'}`);

// Check if fonts.gradle is applied in build.gradle
let buildGradleContent = '';
if (fs.existsSync(androidAppBuildGradlePath)) {
  buildGradleContent = fs.readFileSync(androidAppBuildGradlePath, 'utf8');
  const hasFontsGradleApplied = buildGradleContent.includes("apply from: \"../../node_modules/react-native-vector-icons/fonts.gradle");
  console.log(`\n🔧 Fonts.gradle applied: ${hasFontsGradleApplied ? '✅ Yes' : '❌ No'}`);
}

// Check if the app is using the correct font files
const fontFiles = [
  'MaterialIcons.ttf',
  'MaterialCommunityIcons.ttf',
  'Feather.ttf'
];

console.log('\n🔤 Checking font files in android/app/src/main/assets/fonts/:');
const fontsDir = path.join('android', 'app', 'src', 'main', 'assets', 'fonts');

if (fs.existsSync(fontsDir)) {
  const existingFonts = fs.readdirSync(fontsDir);
  fontFiles.forEach(font => {
    console.log(`- ${font}: ${existingFonts.includes(font) ? '✅ Found' : '❌ Missing'}`);
  });
} else {
  console.log('❌ Fonts directory does not exist!');
}

console.log('\n✅ Verification complete!');

// Provide next steps
console.log('\nNext steps:');
console.log('1. If any files are missing, try running:');
console.log('   npx react-native link react-native-vector-icons');
console.log('2. Then clean and rebuild your Android project');
console.log('3. If issues persist, manually copy the .ttf files from:');
console.log('   node_modules/react-native-vector-icons/Fonts/ to android/app/src/main/assets/fonts/');
