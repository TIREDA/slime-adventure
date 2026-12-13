import { describe, expect, it } from 'vitest';
import { BigNumber } from '../BigNumber';

describe('BigNumber', () => {
  it('规范化构造与零值处理', () => {
    expect(BigNumber.from(0).isZero()).toBe(true);
    expect(new BigNumber(Number.NaN).isZero()).toBe(true);
    expect(new BigNumber(Number.POSITIVE_INFINITY).isZero()).toBe(true);

    const n = new BigNumber(1250);
    expect(n.mantissa).toBeCloseTo(1.25, 10);
    expect(n.exponent).toBe(3);

    const fracExp = new BigNumber(1, 2.5);
    expect(fracExp.toNumber()).toBeCloseTo(Math.pow(10, 2.5), 6);
  });

  it('基础四则运算与大指数精度', () => {
    const a = BigNumber.from(1500);
    const b = BigNumber.from(2500);
    expect(a.add(b).toNumber()).toBeCloseTo(4000, 6);
    expect(b.sub(a).toNumber()).toBeCloseTo(1000, 6);
    expect(a.mul(b).toNumber()).toBeCloseTo(3_750_000, 3);
    expect(b.div(a).toNumber()).toBeCloseTo(5 / 3, 8);

    // 指数差 > 15 时保留大值
    const huge = new BigNumber(1, 50);
    const tiny = new BigNumber(9, 10);
    expect(huge.add(tiny).compare(huge)).toBe(0);

    // 超出 JS Number 上限（1e308）依然可计算
    const beyondFloat = BigNumber.pow(10, 400);
    expect(beyondFloat.exponent).toBe(400);
    expect(beyondFloat.mul(2).mantissa).toBeCloseTo(2, 10);
  });

  it('floor 正确处理正数与负数', () => {
    expect(BigNumber.from(12.9).floor().toNumber()).toBe(12);
    expect(BigNumber.from(0.5).floor().isZero()).toBe(true);
    expect(BigNumber.from(-0.5).floor().toNumber()).toBe(-1);
    expect(BigNumber.from(-12.2).floor().toNumber()).toBe(-13);
  });

  it('格式化覆盖 K/M/B/T/AA/AB 及四舍五入进位边界', () => {
    expect(BigNumber.ZERO.format()).toBe('0');
    expect(BigNumber.from(999).format()).toBe('999');
    expect(BigNumber.from(1250).format()).toBe('1.25K');
    expect(BigNumber.from(12_500).format()).toBe('12.5K');
    expect(BigNumber.from(125_000).format()).toBe('125K');
    expect(new BigNumber(1, 15).format()).toBe('1.00AA');
    expect(new BigNumber(1, 18).format()).toBe('1.00AB');
    // 999.9K 四舍五入不应显示 "1000K"，应自动进位为 "1.00M"
    expect(BigNumber.from(999_900).format()).toBe('1.00M');
  });

  it('JSON 往返序列化无损', () => {
    const orig = new BigNumber(3.14159, 42);
    const restored = BigNumber.from(orig.toJSON());
    expect(restored.compare(orig)).toBe(0);
  });
});
