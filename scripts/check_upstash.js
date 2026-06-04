const fs = require('fs');
const { Redis } = require('@upstash/redis');

const content = fs.readFileSync('.env.local', 'utf8');
content.split(/\r?\n/).forEach((l) => {
  if (l.trim() && l.includes('=')) {
    const k = l.split('=')[0];
    let v = l.split('=').slice(1).join('=');
    v = v.replace(/^"|"$/g, '');
    process.env[k] = v;
  }
});

async function main() {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    console.error('Missing KV_REST_API_URL or KV_REST_API_TOKEN');
    process.exit(1);
  }

  const r = new Redis({ url, token });
  try {
    const v = await r.get('tinylink:links');
    console.log('UPSTASH_VALUE:', v);
  } catch (err) {
    console.error('UPSTASH_ERR:', err);
  }
}

main();
