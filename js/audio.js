/* ==========================================================
   audio.js · 银铜浩的音乐小站
   功能：右下角背景音乐开关（《童年的回忆》循环播放）
   说明：浏览器不允许"未经用户操作就自动播放带声音的媒体"，
        所以首次点击/按键后才真正开始播放，这是正常现象。
   ========================================================== */
(function () {
    'use strict';

    var STORAGE_KEY = 'yinhao_music_site_bgm';
    var bgm, enabled, unlocked, toggleBtn, widget;

    function getPreference() {
        try {
            var v = window.localStorage.getItem(STORAGE_KEY);
            return v === null ? true : v === '1';
        } catch (e) { return true; }
    }

    function setPreference(on) {
        try { window.localStorage.setItem(STORAGE_KEY, on ? '1' : '0'); } catch (e) {}
    }

    function playBgm() {
        if (!enabled) return;
        var p = bgm.play();
        if (p && p.catch) { p.catch(function () {}); }
    }

    function unlock() {
        if (unlocked) return;
        unlocked = true;
        if (enabled) playBgm();
    }

    function updateUI() {
        if (!toggleBtn) return;
        widget.classList.toggle('is-muted', !enabled);
        toggleBtn.setAttribute('aria-label', enabled ? '关闭背景音乐' : '开启背景音乐');
        toggleBtn.textContent = enabled ? '♪' : '×';
    }

    function toggle() {
        enabled = !enabled;
        setPreference(enabled);
        if (enabled) { playBgm(); } else { bgm.pause(); }
        updateUI();
    }

    function buildWidget() {
        widget = document.createElement('div');
        widget.className = 'bgm-widget';
        toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'bgm-toggle';
        toggleBtn.title = '背景音乐开关';
        widget.appendChild(toggleBtn);
        var label = document.createElement('span');
        label.className = 'bgm-label';
        label.textContent = '背景音乐';
        widget.appendChild(label);
        toggleBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            unlock();
            toggle();
        });
        document.body.appendChild(widget);
        updateUI();
    }

    function init() {
        bgm = new Audio('media/bgm-childhood.mp3');
        bgm.loop = true;
        bgm.volume = 0.3;
        bgm.preload = 'auto';
        enabled = getPreference();
        unlocked = false;

        buildWidget();

        // 首次用户交互后解锁播放（浏览器自动播放策略）
        ['click', 'keydown', 'mousemove', 'touchstart'].forEach(function (evt) {
            document.addEventListener(evt, unlock, { once: true, passive: true });
        });

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) { bgm.pause(); }
            else if (enabled && unlocked) { playBgm(); }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
