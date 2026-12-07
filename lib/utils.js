// lib/utils.js
window.SabisUtils = {
  formatPercent(val) {
    return parseFloat(val).toFixed(2) + '%';
  },
  calculateWeighted(periodicAvg, amsAvg) {
    return (periodicAvg * 0.70) + (amsAvg * 0.30);
  }
};
