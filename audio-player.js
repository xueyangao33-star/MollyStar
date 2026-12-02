/* Prerecorded audio works without a device speech-synthesis voice. */
(function () {
  'use strict';
  class WordAudio {
    constructor(onStatus = () => {}) {
      this.element = document.createElement('audio');
      this.element.preload = 'auto';
      this.element.hidden = true;
      this.element.setAttribute('playsinline', '');
      this.element.setAttribute('webkit-playsinline', '');
      document.body.appendChild(this.element);
      this.onStatus = onStatus;
      this.sequence = 0;
      this.timer = null;
    }
    path(text) { return 'audio-natural/' + encodeURIComponent(text.replace(/ /g, '-')) + '.mp3'; }
    stop() {
      this.sequence++;
      clearTimeout(this.timer);
      this.element.onended = null;
      this.element.onerror = null;
      this.element.pause();
      try { this.element.currentTime = 0; } catch (_) {}
      this.onStatus('idle');
    }
    prepare(text) {
      this.stop();
      const path = this.path(text);
      if (this.element.getAttribute('src') !== path) {
        this.element.src = path;
        this.element.load();
      }
    }
    play(text) {
      this.prepare(text);
      const ticket = this.sequence;
      let failed = false;
      const fail = error => {
        if (ticket !== this.sequence || failed || error?.name === 'AbortError') return;
        failed = true;
        clearTimeout(this.timer);
        this.element.pause();
        this.onStatus('error', error?.name === 'NotAllowedError'
          ? '浏览器阻止了播放，请再点一次小耳朵，或在系统浏览器中打开游戏。'
          : '音频未能加载，请检查网络后再点一次小耳朵。');
      };
      this.element.onerror = () => fail(this.element.error);
      this.element.onended = () => {
        if (ticket === this.sequence) this.onStatus('idle');
      };
      this.onStatus('loading');
      this.timer = setTimeout(() => fail(new Error('Audio load timeout')), 15000);
      try {
        // Keep play() in the tap handler; do not wait for a fetch or canplay event.
        const result = this.element.play();
        if (result && typeof result.then === 'function') result.then(() => {
          if (ticket === this.sequence && !failed) {
            clearTimeout(this.timer);
            this.onStatus('playing');
          }
        }).catch(fail);
        else { clearTimeout(this.timer); this.onStatus('playing'); }
      } catch (error) { fail(error); }
    }
  }
  window.WordAudio = WordAudio;
})();
