interface Props {
  qrDataUrl: string;
  targetUrl: string;
  setTitle: string;
}

export function QRCodeDisplay({ qrDataUrl, targetUrl, setTitle }: Props) {
  function download() {
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${setTitle.replace(/\s+/g, '-').toLowerCase()}-qr.png`;
    link.click();
  }

  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <img
        src={qrDataUrl}
        alt={`QR code for ${setTitle}`}
        style={{ width: 220, height: 220, maxWidth: '100%' }}
      />
      <p>
        <a href={targetUrl} target="_blank" rel="noreferrer">
          {targetUrl}
        </a>
      </p>
      <button className="btn btn-secondary" onClick={download}>
        Download QR
      </button>
    </div>
  );
}
