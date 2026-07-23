const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const env = require('./config/env');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors({ origin: [env.adminCorsOrigin, env.publicCorsOrigin] }));
app.use(express.json());

app.use('/api', routes);

app.use(errorHandler);

module.exports = app;
