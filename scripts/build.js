#!/usr/bin/env node
/**
 * Build script using esbuild + pkg for proper binary generation
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const projectRoot = path.join(__dirname, '..');

async function build() {
  console.log('🔨 Building gameplay-tiktok-publisher v2.0...\n');

  // 1. Bundle with esbuild (CommonJS output)
  console.log('📦 Bundling with esbuild...');
  try {
    execSync('npx esbuild src/bin.js --platform=node --target=node18 --format=cjs --bundle --external:node-canvas --outfile=dist/gtp-bundle.js', {
      cwd: projectRoot,
      stdio: 'inherit'
    });
    console.log('✅ Esbuild complete\n');
  } catch (error) {
    console.error('❌ Esbuild failed:', error.message);
    process.exit(1);
  }

  // 2. Package with pkg
  console.log('📦 Packaging with pkg...');
  try {
    execSync('npx pkg dist/gtp-bundle.js --targets node18-linux,node18-macos,node18-win --output dist/gtp --public-packages "*"', {
      cwd: projectRoot,
      stdio: 'inherit'
    });
    console.log('✅ Pkg complete\n');
  } catch (error) {
    console.error('❌ Pkg failed:', error.message);
    process.exit(1);
  }

  // 3. Verify binaries
  console.log('🔍 Verifying binaries...');
  const binaries = ['gtp-linux', 'gtp-macos', 'gtp-win.exe'];
  for (const bin of binaries) {
    const binPath = path.join(projectRoot, 'dist', bin);
    if (fs.existsSync(binPath)) {
      const stats = fs.statSync(binPath);
      console.log(`  ✅ ${bin} (${(stats.size / 1024 / 1024).toFixed(1)} MB)`);
    } else {
      console.log(`  ❌ ${bin} missing`);
    }
  }

  console.log('\n🎉 Build complete! Binaries in dist/');
}

build().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});