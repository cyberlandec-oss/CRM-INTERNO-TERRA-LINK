module.exports = {
  apps: [
    {
      name: 'agrodevec-crm',
      script: 'npm',
      args: 'run start --workspace=@agrodevec/crm',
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
      name: 'agrodevec-marketing',
      script: 'npm',
      args: 'run start --workspace=@agrodevec/marketing',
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
