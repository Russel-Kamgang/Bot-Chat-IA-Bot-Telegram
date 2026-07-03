import { Bot } from 'grammy';
import { generateAssistantResponse } from './ai.service.js';

const histories = new Map();
let bot;

function getConversationId(context) {
  // console.log(`${context.chat.id}:${context.from?.id || context.chat.id}`);
  return `${context.chat.id}:${context.from?.id || context.chat.id}`;
}

async function replyInChunks(context, text) {
  const chunks = text.match(/[\s\S]{1,4000}/g) || ['Je n’ai pas pu générer de réponse.'];

  for (const chunk of chunks) {
    await context.reply(chunk);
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
      'Bonjour ! Je suis ton assistant IA. Envoie-moi simplement un message. Utilise /reset pour effacer notre conversation.',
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

    console.log('histories', histories);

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
