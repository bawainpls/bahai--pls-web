import crypto from 'node:crypto';

/* Google Drive lewat service account, tanpa pustaka tambahan */
let cached = { token: null, exp: 0 };
const b64u = b => Buffer.from(b).toString('base64url');

function creds() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('Kunci Google belum diatur');
  const j = JSON.parse(raw);
  return { email: j.client_email, key: String(j.private_key).replace(/\\n/g, '\n') };
}
export function driveReady() { return !!(process.env.GOOGLE_SERVICE_ACCOUNT_JSON && process.env.DRIVE_FOLDER_ID); }

async function token() {
  const now = Math.floor(Date.now() / 1000);
  if (cached.token && cached.exp - 60 > now) return cached.token;
  const c = creds();
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64u(JSON.stringify({ iss: c.email, scope: 'https://www.googleapis.com/auth/drive', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const sig = crypto.sign('RSA-SHA256', Buffer.from(head + '.' + claim), c.key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + head + '.' + claim + '.' + sig,
  });
  const j = await r.json();
  if (!r.ok || !j.access_token) throw new Error('Gagal masuk ke Google: ' + (j.error_description || j.error || r.status));
  cached = { token: j.access_token, exp: now + (j.expires_in || 3600) };
  return cached.token;
}

export async function uploadJpeg(name, buf) {
  const t = await token();
  const boundary = 'bp' + crypto.randomBytes(8).toString('hex');
  const meta = JSON.stringify({ name, parents: [process.env.DRIVE_FOLDER_ID], mimeType: 'image/jpeg' });
  const body = Buffer.concat([
    Buffer.from('--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + boundary + '\r\nContent-Type: image/jpeg\r\n\r\n'),
    buf, Buffer.from('\r\n--' + boundary + '--'),
  ]);
  const r = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id', {
    method: 'POST', headers: { authorization: 'Bearer ' + t, 'content-type': 'multipart/related; boundary=' + boundary }, body,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.id) throw new Error('Upload Drive gagal: ' + ((j.error && j.error.message) || r.status));
  return j.id;
}

export async function downloadFile(id) {
  const t = await token();
  const r = await fetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id) + '?alt=media&supportsAllDrives=true', { headers: { authorization: 'Bearer ' + t } });
  if (!r.ok) throw new Error('Foto tidak ditemukan di Drive');
  return r;
}

export async function deleteFile(id) {
  try {
    const t = await token();
    await fetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id) + '?supportsAllDrives=true', { method: 'DELETE', headers: { authorization: 'Bearer ' + t } });
  } catch (e) { /* tidak fatal */ }
}
