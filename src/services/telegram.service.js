import { Bot } from 'grammy';
import { generateAssistantResponse } from './ai.service.js';

const histories = new Map();
let bot;

function getConversationId(context) {
  return `${context.chat.id}:${context.from?.id || context.chat.id}`;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function markdownToTelegramHtml(text) {
  let result = text;

  result = result.replace(/```(\w*)\n([\s\S]*?)```/g, (_match, _lang, code) => {
    return `<pre><code>${escapeHtml(code.trim())}</code></pre>`;
  });

  result = result.replace(/`([^`\n]+)`/g, (_match, code) => {
    return `<code>${escapeHtml(code)}</code>`;
  });

  result = result.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  result = result.replace(/__(.+?)__/g, '<i>$1</i>');
  result = result.replace(/_(.+?)_/g, '<i>$1</i>');

  result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  result = result.replace(/^- (.+)$/gm, '• $1');

  return result;
}

async function replyInChunks(context, text) {
  const formatted = markdownToTelegramHtml(text);
  const chunks = formatted.match(/[\s\S]{1,4000}/g) || ['Je n\'ai pas pu générer de réponse.'];

  for (const chunk of chunks) {
    await context.reply(chunk, { parse_mode: 'HTML' });
  }
}

export function startTelegramBot() {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    console.warn(
      'Telegram désactivé : TELEGRAM_BOT_TOKEN est absente du fichier .env.',
    );
    return;
  }

  bot = new Bot(token);

  bot.command('start', async (context) => {
    await context.reply(
      'Bonjour ! Je suis ton assistant IA. Envoie-moi simplement un message.\nUtilise /reset pour effacer notre conversation.',
    );
  });

  bot.command('reset', async (context) => {
    histories.delete(getConversationId(context));
    await context.reply('La conversation a été réinitialisée.\nDe quoi veux-tu parler maintenant ?');
  });

  bot.on('message:text', async (context) => {
    const conversationId = getConversationId(context);
    const history = histories.get(conversationId) || [];
    const message = context.message.text;

    await context.replyWithChatAction('typing');

    const result = await generateAssistantResponse({ message, history });
    const updatedHistory = [
      ...history,
      { role: 'user', content: message },
      { role: 'assistant', content: result.message },
    ].slice(-20);

    histories.set(conversationId, updatedHistory);

    await replyInChunks(context, result.message);
  });

  bot.catch(async (error) => {
    console.error('Telegram bot error:', error.error);

    try {
      await error.ctx.reply(
        'Désolé, une erreur est survenue. Réessaie dans quelques instants.',
      );
    } catch (replyError) {
      console.error('Telegram error reply failed:', replyError);
    }
  });

  void bot
    .start({
      onStart: (botInfo) =>
        console.log(`Telegram bot @${botInfo.username} is running.`),
    })
    .catch((error) => console.error('Telegram polling failed:', error));
}

export function stopTelegramBot() {
  bot?.stop();
}
