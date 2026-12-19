// src/components/QRScanner.jsx
// Milestone 4 – QR Code & Bike Unlock (Kenzy Ahmed)
// Opens the phone's camera with html5-qrcode and reports the first QR code it reads.
//
// Props:
//   active          true = camera on, false = camera off (the component stays on the page)
//   paused          true while the parent is sending the unlock request (ignore new scans)
//   onScan(text)    called once with the decoded QR text
//   onError(msg)    called if the camera cannot start (no permission, no camera, not HTTPS)

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';

const READER_ID = 'qr-reader';

export default function QRScanner({ active = true, paused = false, onScan, onError }) {
  const scannerRef = useRef(null); // the Html5Qrcode instance
  const runningRef = useRef(false); // true while the camera is on
  const handledRef = useRef(false); // report only the first read of a code
  const queueRef = useRef(Promise.resolve()); // camera start/stop run one after another
  const onScanRef = useRef(onScan);
  const onErrorRef = useRef(onError);
  const [status, setStatus] = useState('off'); // 'off' | 'starting' | 'on'

  // Keep the latest callbacks without restarting the camera
  useEffect(() => {
    onScanRef.current = onScan;
    onErrorRef.current = onError;
  }, [onScan, onError]);

  // Run camera actions in order, so a stop never interrupts a start that is still running
  const queue = (action) => {
    queueRef.current = queueRef.current.then(action).catch(() => {});
  };

  // Create the scanner when the component appears; turn the camera off when it disappears
  useEffect(() => {
    const scanner = new Html5Qrcode(READER_ID, {
      formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
      verbose: false,
    });
    scannerRef.current = scanner;
    return () => {
      scannerRef.current = null;
      queue(async () => {
        if (runningRef.current) {
          runningRef.current = false;
          await videoPlaying();
          await scanner.stop();
        }
      });
    };
  }, []);

  // Turn the camera on or off when `active` changes.
  // (Started on the next tick because React's development mode mounts components twice.)
  useEffect(() => {
    async function startCamera() {
      const scanner = scannerRef.current;
      if (!scanner || runningRef.current) return;
      setStatus('starting');
      try {
        await scanner.start(
          { facingMode: 'environment' }, // back camera on phones
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (decodedText) => {
            if (handledRef.current) return;
            handledRef.current = true;
            onScanRef.current?.(decodedText.trim());
          },
          () => {}, // "no QR code in this frame" – ignore
        );
        runningRef.current = true;
        setStatus('on');
      } catch (err) {
        setStatus('off');
        onErrorRef.current?.(cameraErrorMessage(err));
      }
    }

    async function stopCamera() {
      const scanner = scannerRef.current;
      if (!scanner || !runningRef.current) return;
      runningRef.current = false;
      await videoPlaying(); // stopping before the video plays makes the browser throw an error
      await scanner.stop();
      setStatus('off');
    }

    const timer = setTimeout(() => queue(active ? startCamera : stopCamera), 0);
    return () => clearTimeout(timer);
  }, [active]);

  // After an error the parent sets paused=false again: allow a new scan
  useEffect(() => {
    if (!paused) handledRef.current = false;
  }, [paused]);

  return (
    <div style={{ width: '100%', display: active ? 'block' : 'none' }}>
      <div id={READER_ID} style={styles.reader} />
      <p style={styles.hint}>
        {status === 'starting' && 'Starting camera…'}
        {status === 'on' && (paused ? 'Checking the code…' : 'Point the camera at the QR code on the bike.')}
      </p>
    </div>
  );
}

// Wait (at most 1 second) until the camera video is really playing (its time has started moving)
function videoPlaying() {
  const video = document.querySelector(`#${READER_ID} video`);
  if (!video || video.currentTime > 0) return Promise.resolve();
  return new Promise((resolve) => {
    video.addEventListener('timeupdate', resolve, { once: true });
    setTimeout(resolve, 1000);
  });
}

// Turn camera errors into a message the rider understands
function cameraErrorMessage(err) {
  const text = String(err?.message || err || '');
  if (/NotAllowed|Permission/i.test(text))
    return 'Camera permission was denied. Allow camera access or enter the bike code manually.';
  if (/NotFound|Requested device not found|no camera/i.test(text))
    return 'No camera was found on this device. Enter the bike code manually.';
  if (/secure|https/i.test(text)) return 'The camera only works over HTTPS. Enter the bike code manually.';
  return 'The camera could not be started. Enter the bike code manually.';
}

const styles = {
  reader: { width: '100%', minHeight: 240, borderRadius: 12, overflow: 'hidden', background: 'var(--ink, #111111)' },
  hint: { margin: '10px 0 0', minHeight: 20, fontSize: 14, color: '#555', textAlign: 'center' },
};
