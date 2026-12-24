import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;
import qrcode from 'qrcode';
import qrcodeTerminal from 'qrcode-terminal';
import fs from 'fs';
import path from 'path';

let client = null;
let clientStatus = 'DISCONNECTED'; // 'DISCONNECTED' | 'INITIALIZING' | 'QR_READY' | 'AUTHENTICATED' | 'READY' | 'AUTH_FAILURE'
let currentQrDataUrl = null;
let currentQrRaw = null;
let clientInfo = null;
let initPromise = null;

/**
 * Locate Chrome on Windows or default
 */
const getChromeExecutablePath = () => {
  const commonPaths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    process.env.CHROME_PATH,
  ];

  for (const p of commonPaths) {
    if (p && fs.existsSync(p)) {
      return p;
    }
  }
  return undefined; // Fall back to Puppeteer bundled Chromium
};

/**
 * Initialize WhatsApp Web Bot with persistent session
 */
export const initializeWhatsAppBot = async () => {
  if (clientStatus === 'READY' || clientStatus === 'INITIALIZING') {
    return { status: clientStatus, info: clientInfo };
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      clientStatus = 'INITIALIZING';
      currentQrDataUrl = null;
      currentQrRaw = null;

      const chromePath = getChromeExecutablePath();
      console.log('🤖 [WHATSAPP BOT] Initializing WhatsApp Web Client...');
      if (chromePath) {
        console.log(`🤖 [WHATSAPP BOT] Using Google Chrome at: ${chromePath}`);
      }

      const puppeteerOptions = {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
        ],
      };

      if (chromePath) {
        puppeteerOptions.executablePath = chromePath;
      }

      client = new Client({
        authStrategy: new LocalAuth({
          dataPath: path.resolve(process.cwd(), '.wwebjs_auth'),
        }),
        puppeteer: puppeteerOptions,
      });

      // QR Code Event
      client.on('qr', async (qr) => {
        clientStatus = 'QR_READY';
        currentQrRaw = qr;

        try {
          currentQrDataUrl = await qrcode.toDataURL(qr, { margin: 2, scale: 6 });
        } catch (e) {
          console.error('Failed to generate QR data URL:', e);
        }

        console.log('\n======================================================');
        console.log('📱 [WHATSAPP BOT] SCAN THIS QR CODE WITH YOUR PHONE:');
        console.log('👉 WhatsApp -> Settings / Menu > Linked Devices > Link a Device');
        console.log('======================================================\n');
        qrcodeTerminal.generate(qr, { small: true });
        console.log('======================================================\n');
      });

      // Authenticated Event
      client.on('authenticated', () => {
        clientStatus = 'AUTHENTICATED';
        currentQrDataUrl = null;
        currentQrRaw = null;
        console.log('✅ [WHATSAPP BOT] Authentication successful! Establishing session...');
      });

      // Ready Event
      client.on('ready', () => {
        clientStatus = 'READY';
        currentQrDataUrl = null;
        currentQrRaw = null;

        const wid = client.info?.wid?.user || 'Unknown';
        const pushname = client.info?.pushname || 'User';
        clientInfo = {
          phone: wid,
          name: pushname,
          platform: client.info?.platform || 'WhatsApp Web',
        };

        console.log('\n======================================================');
        console.log(`🚀 [WHATSAPP BOT] CLIENT IS READY AND LINKED!`);
        console.log(`📞 Linked Number: +${wid} (${pushname})`);
        console.log(`⚡ Real background messages will now be sent from this number!`);
        console.log('======================================================\n');
      });

      // Auth Failure
      client.on('auth_failure', (msg) => {
        clientStatus = 'AUTH_FAILURE';
        currentQrDataUrl = null;
        console.error('❌ [WHATSAPP BOT] Authentication failure:', msg);
      });

      // Disconnected Event
      client.on('disconnected', (reason) => {
        clientStatus = 'DISCONNECTED';
        clientInfo = null;
        currentQrDataUrl = null;
        console.warn('⚠️ [WHATSAPP BOT] Client disconnected:', reason);
      });

      await client.initialize();
      return { status: clientStatus, info: clientInfo };
    } catch (err) {
      clientStatus = 'DISCONNECTED';
      console.error('❌ [WHATSAPP BOT] Initialization error:', err.message);
      throw err;
    } finally {
      initPromise = null;
    }
  })();

  return initPromise;
};

/**
 * Returns current status and QR data
 */
export const getWhatsAppBotStatus = () => {
  return {
    status: clientStatus,
    isReady: clientStatus === 'READY',
    qrCodeDataUrl: currentQrDataUrl,
    qrRaw: currentQrRaw,
    clientInfo,
  };
};

/**
 * Send real WhatsApp message to target phone number
 */
export const sendWhatsAppMessage = async (phone, message) => {
  if (clientStatus !== 'READY' || !client) {
    throw new Error(
      `WhatsApp Bot is not ready. Current status: ${clientStatus}. Please scan the QR code to link your WhatsApp.`
    );
  }

  // Clean phone to numeric format with country code
  let cleanPhone = phone.toString().replace(/[^0-9]/g, '');
  if (cleanPhone.length === 10) {
    cleanPhone = '91' + cleanPhone;
  }

  const chatId = `${cleanPhone}@c.us`;

  console.log(`📤 [WHATSAPP BOT] Sending real WhatsApp to +${cleanPhone}...`);
  const response = await client.sendMessage(chatId, message);

  console.log(`✅ [WHATSAPP BOT] Real WhatsApp delivered! ID: ${response.id.id}`);
  return {
    success: true,
    messageId: response.id.id,
    timestamp: response.timestamp,
    phone: cleanPhone,
  };
};

/**
 * Disconnect and destroy client
 */
export const disconnectWhatsAppBot = async () => {
  if (client) {
    try {
      await client.destroy();
    } catch (e) {
      console.warn('Error destroying client:', e.message);
    }
    client = null;
  }
  clientStatus = 'DISCONNECTED';
  clientInfo = null;
  currentQrDataUrl = null;
  currentQrRaw = null;
  return { success: true };
};
