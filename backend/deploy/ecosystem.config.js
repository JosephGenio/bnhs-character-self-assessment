module.exports = {
  apps: [
    {
      name: 'bnhs-char-assessment-backend',
      cwd: __dirname + '/..',
      script: 'src/server.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
