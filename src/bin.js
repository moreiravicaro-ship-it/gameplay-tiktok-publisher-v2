#!/usr/bin/env node
/**
 * CommonJS entry point for pkg compatibility
 * Uses require() for better pkg bundling compatibility
 */

const program = require('commander');
const chalk = require('chalk');
const { discoverVideos } = require('./discover.js');
const { analyzeVideos } = require('./analyze.js');
const { generateAll } = require('./generate/index.js');
const { loadGenreTemplate } = require('./genres/index.js');
const { loadLocale } = require('./locales/index.js');
const { runConnector } = require('./connectors/index.js');

program
  .name('gtp')
  .description('Gameplay TikTok/Reels/Shorts Publisher v2.0 - Complete pipeline for gameplay series')
  .version('2.0.0');

program
  .command('init')
  .description('Initialize new series project')
  .requiredOption('-i, --input <path>', 'Input folder with video files')
  .requiredOption('-g, --game <name>', 'Game name')
  .requiredOption('--genre <genre>', 'Game genre (souls-like, fps, rpg, horror, racing, sports, strategy, sandbox, roguelike, metroidvania, cozy, fighting)')
  .requiredOption('--handles <json>', 'Social handles JSON: {"tiktok":"@user","instagram":"@user","youtube":"@user"}')
  .option('--link <url>', 'Linktree/playlist URL')
  .option('--languages <codes>', 'Target languages (comma-separated)', 'pt-BR,en-US,es-ES')
  .option('--platforms <list>', 'Target platforms (comma-separated)', 'tiktok,reels,shorts')
  .option('-o, --output <path>', 'Output directory', './output')
  .action(async (options) => {
    console.log(chalk.cyan('\n🎮 Gameplay TikTok/Reels/Shorts Publisher v2.0\n'));

    const handles = JSON.parse(options.handles);
    const languages = options.languages.split(',').map(l => l.trim());
    const platforms = options.platforms.split(',').map(p => p.trim());

    console.log(chalk.yellow('📁 Discovering videos...'));
    const videos = await discoverVideos(options.input);
    console.log(chalk.green(`  Found ${videos.length} videos`));

    console.log(chalk.yellow('🔍 Analyzing video specs...'));
    const analysis = await analyzeVideos(videos);
    console.log(chalk.green(`  Analysis complete: ${analysis.valid} valid, ${analysis.warnings.length} warnings`));

    console.log(chalk.yellow('📚 Loading genre template...'));
    const genreTemplate = loadGenreTemplate(options.genre);

    console.log(chalk.yellow('🌍 Loading locales...'));
    const locales = {};
    for (const lang of languages) {
      locales[lang] = loadLocale(lang);
    }

    console.log(chalk.yellow('⚙️ Generating all deliverables...'));
    await generateAll({
      gameName: options.game,
      genre: options.genre,
      handles,
      link: options.link,
      languages,
      platforms,
      videos,
      analysis,
      genreTemplate,
      locales,
      outputDir: options.output
    });

    console.log(chalk.green('\n✅ All deliverables generated successfully!'));
    console.log(chalk.cyan(`📂 Output: ${options.output}\n`));
  });

program
  .command('schedule')
  .description('Run scheduler connector to publish')
  .requiredOption('-c, --connector <name>', 'Connector: buffer, later, ayrshare, metricool, meta, youtube, tiktok')
  .requiredOption('--csv <path>', 'Path to cronograma-mestre.csv')
  .option('--dry-run', 'Simulate without publishing', false)
  .action(async (options) => {
    console.log(chalk.cyan(`\n📅 Running connector: ${options.connector}\n`));
    await runConnector(options.connector, options.csv, options.dryRun);
    console.log(chalk.green('\n✅ Scheduling complete!\n'));
  });

program
  .command('validate')
  .description('Validate video specs without generating')
  .requiredOption('-i, --input <path>', 'Input folder with video files')
  .action(async (options) => {
    console.log(chalk.cyan('\n🔍 Validating videos...\n'));
    const videos = await discoverVideos(options.input);
    const analysis = await analyzeVideos(videos);

    console.log(chalk.yellow(`\n📊 Results: ${analysis.valid}/${videos.length} valid`));
    if (analysis.warnings.length) {
      console.log(chalk.yellow('\n⚠️ Warnings:'));
      analysis.warnings.forEach(w => console.log(chalk.yellow(`  - ${w}`)));
    }
    if (analysis.errors.length) {
      console.log(chalk.red('\n❌ Errors:'));
      analysis.errors.forEach(e => console.log(chalk.red(`  - ${e}`)));
    }
  });

program.parse();