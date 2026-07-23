const QRCode = require('qrcode');

function toDataUrl(targetUrl) {
  return QRCode.toDataURL(targetUrl);
}

module.exports = { toDataUrl };
