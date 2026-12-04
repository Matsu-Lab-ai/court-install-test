// ==UserScript==
// @name         Court Install Test
// @namespace    urn:kumamoto-court:install-test
// @version      1.0.0
// @description  Local display test only. No reservation access or data collection.
// @match        https://example.com/*
// @grant        none
// @run-at       document-end
// @noframes
// ==/UserScript==
(() => {
  'use strict';
  if (document.getElementById('court-install-test')) return;
  const panel = document.createElement('div');
  panel.id = 'court-install-test';
  Object.assign(panel.style, {padding:'20px',margin:'16px auto',maxWidth:'420px',background:'#166443',color:'#fff',borderRadius:'12px',font:'16px system-ui,sans-serif',textAlign:'center',boxSizing:'border-box'});
  const title = document.createElement('strong');
  title.textContent = '🎾 インストール成功！';
  const detail = document.createElement('p');
  detail.textContent = '導入確認専用 v1.0.0（予約サイトへのアクセスなし）';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = '動作確認';
  Object.assign(button.style, {padding:'10px 16px',border:'0',borderRadius:'8px',background:'#fff',color:'#166443',font:'inherit'});
  button.addEventListener('click', () => { button.textContent = '✓ 動作確認完了'; });
  panel.append(title, detail, button);
  document.body.prepend(panel);
})();
