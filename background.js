// Click the extension icon to turn Hinglish conversion ON / OFF.
async function setBadge(on) {
  await chrome.action.setBadgeText({ text: on ? 'ON' : 'OFF' });
  await chrome.action.setBadgeBackgroundColor({ color: on ? '#16a34a' : '#6b7280' });
}

async function refreshBadge() {
  const { enabled = true } = await chrome.storage.sync.get('enabled');
  await setBadge(enabled);
}

chrome.runtime.onInstalled.addListener(refreshBadge);
chrome.runtime.onStartup.addListener(refreshBadge);

chrome.action.onClicked.addListener(async () => {
  const { enabled = true } = await chrome.storage.sync.get('enabled');
  await chrome.storage.sync.set({ enabled: !enabled });
  await setBadge(!enabled);
});
