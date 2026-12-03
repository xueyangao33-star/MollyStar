(function () {
  'use strict';
  const rewards = [
    { name: '礼物盒', icon: '🎁' },
    { name: '小精灵', icon: '🧚‍♀️' },
    { name: '蝴蝶', icon: '🦋' },
    { name: '小裙子', icon: '👗' },
    { name: '正正萌可', image: 'assets/rewards/zhengzheng.png' },
    { name: '礼花棒', icon: '🎉' },
    { name: '小花', icon: '🌸' },
    { name: '甜甜圈', icon: '🍩' },
    { name: '气球', icon: '🎈' },
    { name: '星星', icon: '⭐' }
  ];
  function nextStage(mode) {
    if (mode === 'learn') return { mode: 'match', reuse: true, label: '下一关：给朋友发名牌' };
    if (mode === 'match') return { mode: 'ride', reuse: true, label: '下一关：小火车接乘客' };
    return { mode: 'learn', reuse: false, label: '学习下一组单词' };
  }
  function selectBatch(candidates, previousIds, progress, count) {
    const previous = new Set(previousIds);
    // Caller shuffles first. Exclude the last group where the pool is large enough.
    const exposure = w => {
      const p = progress[w.id] || {};
      return (p.seen || 0) + (p.match || 0) + (p.help || 0) + (p.solo || 0);
    };
    return [...candidates].sort((a, b) =>
      Number(previous.has(a.id)) - Number(previous.has(b.id)) || exposure(a) - exposure(b)
    ).slice(0, count);
  }
  function rewardAt(index) { return { ...rewards[index % rewards.length] }; }
  const rules = { nextStage, selectBatch, rewardAt, rewards };
  if (typeof module !== 'undefined' && module.exports) module.exports = rules;
  else window.GameRules = rules;
})();
