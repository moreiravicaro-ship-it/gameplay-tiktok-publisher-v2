import { runBuffer } from './buffer.js';
import { runLater } from './later.js';
import { runAyrshare } from './ayrshare.js';
import { runMetricool } from './metricool.js';
import { runMetaBusiness } from './meta-business.js';
import { runYouTube } from './youtube.js';
import { runTikTokCSV } from './tiktok-csv.js';

/**
 * Run scheduler connector
 */
export async function runConnector(connectorName, csvPath, dryRun = false) {
  const connectors = {
    buffer: runBuffer,
    later: runLater,
    ayrshare: runAyrshare,
    metricool: runMetricool,
    meta: runMetaBusiness,
    youtube: runYouTube,
    tiktok: runTikTokCSV
  };

  const connector = connectors[connectorName.toLowerCase()];
  if (!connector) {
    throw new Error(`Connector '${connectorName}' not found. Available: ${Object.keys(connectors).join(', ')}`);
  }

  return await connector(csvPath, dryRun);
}