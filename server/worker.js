const jobs = ["Polling chain indexer", "Syncing oracle anchors", "Running bank reconciliation", "Refreshing AI risk snapshots"];

function run() {
  for (const job of jobs) console.log(`[worker] ${job}`);
}

run();
setInterval(run, Number(process.env.WORKER_INTERVAL_MS || 30_000));
