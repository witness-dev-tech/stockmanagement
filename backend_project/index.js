const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Import Routes
app.use('/auth', require('./routes/auth'));
app.use('/parts', require('./routes/spareParts'));
app.use('/stock', require('./routes/stock'));
app.use('/api/reports', require('./routes/reports'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SIMS Server running on port ${PORT}`));