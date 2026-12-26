const fs = require('node:fs');
const file = '.env.filess';

async function check() {
  const existing = fs.existsSync(file);
  const uri = existing ? require('dotenv').parse(fs.readFileSync(file)).FILESS_URL : process.env.FILESS_URL;
  if (!uri || /[\r\n"]/.test(uri)) throw new Error();
  process.env.FILESS_URL = uri;
  const db = require('../src/config/database');
  try {
    await db.execute('SELECT id FROM users LIMIT 0');
    await db.execute('SELECT id FROM roles LIMIT 0');
    if (!existing) {
      fs.writeFileSync(file, 'FILESS_URL=' + JSON.stringify(uri) + '\n', { mode: 0o600, flag: 'wx' });
    }
    console.log('Shared SkyLab database connected.');
  } finally {
    await db.end();
  }
}

check().catch(() => {
  console.error('Unable to verify SkyLab MySQL. Check your private URI, network and available connections.');
  process.exitCode = 1;
});
