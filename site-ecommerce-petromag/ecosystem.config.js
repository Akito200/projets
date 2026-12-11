// Configuration PM2 (garde le site allumé 24h/24 sur un VPS)
module.exports = {
  apps: [{
    name: 'petromag',
    script: 'server.js',
    instances: 1,            // SQLite : une seule instance
    autorestart: true,
    max_memory_restart: '400M',
    env: { NODE_ENV: 'production' },
  }],
};
