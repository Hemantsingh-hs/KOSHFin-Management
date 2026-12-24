import {
  initializeWhatsAppBot,
  getWhatsAppBotStatus,
  sendWhatsAppMessage,
  disconnectWhatsAppBot,
} from '../services/whatsappBot.js';

export const getStatus = async (req, res) => {
  try {
    const status = getWhatsAppBotStatus();
    res.json({ success: true, ...status });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const initializeBot = async (req, res) => {
  try {
    // Non-blocking trigger so client gets immediate response while browser spins up
    initializeWhatsAppBot().catch((e) => console.error('Bot init error:', e.message));
    const status = getWhatsAppBotStatus();
    res.json({ success: true, message: 'WhatsApp Bot initialization started.', ...status });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const disconnectBot = async (req, res) => {
  try {
    await disconnectWhatsAppBot();
    res.json({ success: true, message: 'WhatsApp Bot disconnected.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const sendTest = async (req, res) => {
  try {
    const { phone, message } = req.body;
    if (!phone) {
      return res.status(400).json({ success: false, message: 'Target phone number is required.' });
    }

    const testMsg = message || `🔔 *KoshFin Test Alert*\n\nHello! Your WhatsApp Bot is active and connected to KoshFin. Automated rent reminders will be dispatched from this number.`;
    const result = await sendWhatsAppMessage(phone, testMsg);
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
