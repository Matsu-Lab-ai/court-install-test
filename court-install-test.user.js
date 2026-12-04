// ==UserScript==
// @name         Court Install Test
// @namespace    urn:kumamoto-court:install-test
// @version      1.1.0
// @description  Installation test only
// @match        https://matsu-lab-ai.github.io/court-install-test/*
// @updateURL    https://raw.githubusercontent.com/Matsu-Lab-ai/court-install-test/refs/heads/main/court-install-test.user.js
// @downloadURL  https://raw.githubusercontent.com/Matsu-Lab-ai/court-install-test/refs/heads/main/court-install-test.user.js
// @grant        none
// @run-at       document-end
// @noframes
// ==/UserScript==
(() => {
  'use strict';
  if (document.getElementById('court-install-test')) return;
  const panel = document.createElement('div');
  panel.id = 'court-install-test';
  panel.style.cssText = 'padding:20px;margin:16px 0;background:#166443;color:white;border-radius:14px;text-align:center;';
  const title = document.createElement('h2');
  title.style.color = 'white';
  title.textContent = '🎾 インストール成功！';
  const detail = document.createElement('p');
  detail.textContent = '導入確認専用 Ver.1.1.0';
  const button = document.createElement('button');
  button.textContent = '動作確認';
  button.style.cssText = 'padding:12px 20px;border:0;border-radius:8px;background:white;color:#166443;font-size:16px;';
  button.onclick = () => {
    button.textContent = '✓ 動作確認完了';
  };
  panel.append(title, detail, button);
  const target = document.getElementById('test');
  if (target) target.append(panel);
  else document.body.prepend(panel);
})();
