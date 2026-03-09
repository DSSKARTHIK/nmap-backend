const express = require('express');
const { exec } = require('child_process');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('Nmap API is running!'));

app.post('/scan', (req, res) => {
  const { target } = req.body;
  if (!target) return res.status(400).json({ error: 'No target' });
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const nmap = exec(`nmap -sV -sC --script vuln ${target}`);
  nmap.stdout.on('data', (data) => {
    res.write(`data: ${JSON.stringify({ line: data })}\n\n`);
  });
  nmap.stderr.on('data', (data) => {
    res.write(`data: ${JSON.stringify({ line: data })}\n\n`);
  });
  nmap.on('close', () => {
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  });
});

app.listen(process.env.PORT || 3000, () => console.log('Nmap API running!'));
