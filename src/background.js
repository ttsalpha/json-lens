// Content scripts cannot call chrome.fontSettings
chrome.runtime.onMessage.addListener((message, _sender, respond) => {
  if (message !== 'fonts') return
  chrome.fontSettings.getFontList().then(respond)
  return true
})
