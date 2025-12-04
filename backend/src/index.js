require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const path = require('path');
const { securityMiddleware } = require('./middleware/security');
const uploadRouter = require('./routes/upload');
const filesRouter = require('./routes/files');



const app = express();
app.use(morgan('dev'));
app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  methods: ['GET', 'POST']
}));
app.use(securityMiddleware)



app.use('/api/upload', uploadRouter);
app.use('/api/files', filesRouter);


app.get('/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));