import { CouponItem, LOVE_CONFIG } from '../config/loveConfig';

/**
 * 使用纯 HTML5 Canvas 将任意一张专属特权兑换券绘制成 760×450 高清手绘棉纸质感图片
 * - 零第三方库依赖、无跨域污染问题
 * - 同时返回 dataURL（方便在微信内置浏览器弹窗中长按保存相册）并可一键下载 PNG
 */
export function renderCouponToDataUrl(coupon: CouponItem, isClaimed: boolean): string {
  const scale = 2;
  const W = 760;
  const H = 450;
  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.scale(scale, scale);

  // 1. 柔和奶油底板背景
  ctx.fillStyle = '#F7EFE4';
  ctx.fillRect(0, 0, W, H);

  // 2. 票券主体（带柔和阴影和圆角）
  const pad = 26;
  const x = pad;
  const y = pad;
  const cw = W - pad * 2;
  const ch = H - pad * 2;
  const r = 24;

  ctx.save();
  ctx.shadowColor = 'rgba(89, 71, 63, 0.14)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;

  ctx.beginPath();
  ctx.roundRect(x, y, cw, ch, r);
  ctx.fillStyle = coupon.isSSR ? '#FFFBF0' : '#FFF9F2';
  ctx.fill();
  ctx.restore();

  // 顶部柔和主题色块条
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, cw, ch, r);
  ctx.clip();
  if (coupon.isSSR) {
    const ssrGrad = ctx.createLinearGradient(x, y, x + cw, y + 86);
    ssrGrad.addColorStop(0, 'rgba(255, 228, 155, 0.56)');
    ssrGrad.addColorStop(0.5, 'rgba(255, 198, 214, 0.36)');
    ssrGrad.addColorStop(1, 'rgba(184, 223, 255, 0.44)');
    ctx.fillStyle = ssrGrad;
    ctx.fillRect(x, y, cw, 86);
  } else {
    ctx.fillStyle = coupon.accent;
    ctx.globalAlpha = 0.34;
    ctx.fillRect(x, y, cw, 82);
    ctx.globalAlpha = 1;
  }

  // 左侧票根分割虚线
  const stubX = x + 150;
  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = 'rgba(89, 71, 63, 0.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(stubX, y + 14);
  ctx.lineTo(stubX, y + ch - 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 票券外框双细线
  ctx.strokeStyle = coupon.isSSR ? '#D8A236' : 'rgba(89, 71, 63, 0.26)';
  ctx.lineWidth = coupon.isSSR ? 3 : 2;
  ctx.beginPath();
  ctx.roundRect(x, y, cw, ch, r);
  ctx.stroke();

  // 上下两个经典票券半圆裁切缺口
  ctx.fillStyle = '#F7EFE4';
  [y, y + ch].forEach((cy) => {
    ctx.beginPath();
    ctx.arc(stubX, cy, 14, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. 左侧票根内容（编号 + 徽章 + 爱心）
  ctx.fillStyle = '#7C675D';
  ctx.font = 'bold 18px "Quicksand", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(coupon.number, x + 75, y + 50);

  // 手绘风票根小圆章
  ctx.beginPath();
  ctx.arc(x + 75, y + 188, 42, 0, Math.PI * 2);
  ctx.fillStyle = coupon.accent;
  ctx.globalAlpha = 0.55;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#59473F';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#59473F';
  ctx.font = 'bold 17px "LXGW WenKai", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(coupon.badge, x + 75, y + 194);

  ctx.fillStyle = '#9E8A80';
  ctx.font = '14px "LXGW WenKai", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('陆诗晴专享', x + 75, y + 325);
  ctx.fillText('FOR LSQ ♥', x + 75, y + 350);

  // 4. 右侧主票面排版
  const rx = stubX + 36;
  ctx.textAlign = 'left';

  ctx.fillStyle = '#7C675D';
  ctx.font = '600 15px "LXGW WenKai", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`《${LOVE_CONFIG.siteTitle}》· 永久特别权益凭证`, rx, y + 50);

  // 兑换券大标题
  ctx.fillStyle = '#59473F';
  ctx.font = 'bold 38px "LXGW WenKai", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(coupon.title, rx, y + 148);

  // 正文自动换行
  ctx.fillStyle = '#6B574E';
  ctx.font = '21px "LXGW WenKai", "PingFang SC", "Microsoft YaHei", sans-serif';
  const maxWidth = cw - 220;
  let line = '';
  let lineY = y + 202;
  for (const chChar of coupon.description) {
    const test = line + chChar;
    if (ctx.measureText(test).width > maxWidth) {
      ctx.fillText(line, rx, lineY);
      line = chChar;
      lineY += 34;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, rx, lineY);

  // 底部有效期与落款
  ctx.fillStyle = '#9E8A80';
  ctx.font = '16px "LXGW WenKai", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`有效期：${coupon.validity}`, rx, y + ch - 62);
  ctx.fillText(`签发人：穿小雨衣的小鸭子嘎嘎（凭截图随时兑现）`, rx, y + ch - 32);

  // 5. 右下角复古圆形爱心印章
  ctx.save();
  ctx.translate(x + cw - 92, y + ch - 94);
  ctx.rotate(-0.18);
  ctx.strokeStyle = isClaimed ? '#D65A76' : '#C9A89C';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = isClaimed ? '#D65A76' : '#B08F82';
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px "LXGW WenKai", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(isClaimed ? '已生效' : '待领取', 0, -4);
  ctx.font = '12px "LXGW WenKai", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('绝不反悔 ♥', 0, 18);
  ctx.restore();

  return canvas.toDataURL('image/png');
}
