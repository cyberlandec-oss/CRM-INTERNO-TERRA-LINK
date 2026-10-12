module.exports = {
  apps: [
    {
      name: 'agtech-crm',
      script: 'npm',
      args: 'run start --workspace=@agtech/crm',
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      watch: false,
      max_restarts: 10,
      env: {
        NODE_ENV: 'production',
      },
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
    {
      name: 'agtech-marketing',
      script: 'npm',
      args: 'run start --workspace=@agtech/marketing',
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      watch: false,
      max_restarts: 10,
      env: {
        NODE_ENV: 'production',
      },
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
};
