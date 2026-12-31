import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BeforeInstallPromptEvent, promptForInstall } from './usePWAInstall';

function createPromptEvent(
  outcome: 'accepted' | 'dismissed',
  onPrompt: () => void,
): BeforeInstallPromptEvent {
  const event = new Event('beforeinstallprompt') as BeforeInstallPromptEvent;
  event.prompt = async () => onPrompt();
  event.userChoice = Promise.resolve({ outcome, platform: 'web' });
  return event;
}

test('consumes the browser install prompt after acceptance', async () => {
  let promptCount = 0;
  let consumedCount = 0;

  const accepted = await promptForInstall(
    createPromptEvent('accepted', () => promptCount++),
    () => consumedCount++,
  );

  assert.equal(accepted, true);
  assert.equal(promptCount, 1);
  assert.equal(consumedCount, 1);
});

test('consumes the browser install prompt after dismissal', async () => {
  let consumedCount = 0;

  const accepted = await promptForInstall(
    createPromptEvent('dismissed', () => {}),
    () => consumedCount++,
  );

  assert.equal(accepted, false);
  assert.equal(consumedCount, 1);
});

test('consumes the browser install prompt when prompting fails', async () => {
  const event = createPromptEvent('dismissed', () => {
    throw new Error('prompt failed');
  });
  let consumedCount = 0;

  await assert.rejects(
    promptForInstall(event, () => consumedCount++),
    /prompt failed/,
  );
  assert.equal(consumedCount, 1);
});
