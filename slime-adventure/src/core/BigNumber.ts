/**
 * 轻量高性能大数类（Mantissa * 10^Exponent）
 * 零外部依赖，兼容 Web 与微信小游戏，支持无限量级数值成长。
 */
export interface BigNumberJSON {
  m: number;
  e: number;
}

const STANDARD_SUFFIXES = ['', 'K', 'M', 'B', 'T'];

export class BigNumber {
  public readonly mantissa: number;
  public readonly exponent: number;

  public static readonly ZERO = new BigNumber(0, 0);
  public static readonly ONE = new BigNumber(1, 0);

  constructor(mantissa: number, exponent = 0) {
    if (!Number.isFinite(mantissa) || mantissa === 0) {
      this.mantissa = 0;
      this.exponent = 0;
      return;
    }

    const sign = mantissa < 0 ? -1 : 1;
    let absM = Math.abs(mantissa);
    let exp = Math.floor(exponent);

    // 若 exponent 有小数部分，合并到 mantissa
    const frac = exponent - exp;
    if (frac !== 0) {
      absM *= Math.pow(10, frac);
    }

    const log10 = Math.floor(Math.log10(absM));
    absM /= Math.pow(10, log10);
    exp += log10;

    // 浮点边界校正
    if (absM >= 10) {
      absM /= 10;
      exp += 1;
    } else if (absM < 1) {
      absM *= 10;
      exp -= 1;
    }

    this.mantissa = sign * absM;
    this.exponent = exp;
  }

  public static from(value: number | BigNumber | BigNumberJSON): BigNumber {
    if (value instanceof BigNumber) return value;
    if (typeof value === 'number') return new BigNumber(value, 0);
    return new BigNumber(value.m, value.e);
  }

  public static pow(base: number, power: number): BigNumber {
    if (base <= 0) return BigNumber.ZERO;
    if (power === 0) return BigNumber.ONE;
    const log10Val = power * Math.log10(base);
    const exp = Math.floor(log10Val);
    const mantissa = Math.pow(10, log10Val - exp);
    return new BigNumber(mantissa, exp);
  }

  public isZero(): boolean {
    return this.mantissa === 0;
  }

  public toNumber(): number {
    if (this.mantissa === 0) return 0;
    if (this.exponent > 308) return this.mantissa > 0 ? Infinity : -Infinity;
    if (this.exponent < -308) return 0;
    return this.mantissa * Math.pow(10, this.exponent);
  }

  public toJSON(): BigNumberJSON {
    return { m: this.mantissa, e: this.exponent };
  }

  public compare(otherInput: number | BigNumber): number {
    const other = BigNumber.from(otherInput);
    if (this.mantissa === 0 && other.mantissa === 0) return 0;
    if (this.mantissa >= 0 && other.mantissa < 0) return 1;
    if (this.mantissa < 0 && other.mantissa >= 0) return -1;
    if (this.mantissa === 0) return other.mantissa > 0 ? -1 : 1;
    if (other.mantissa === 0) return this.mantissa > 0 ? 1 : -1;

    const sign = this.mantissa > 0 ? 1 : -1;
    if (this.exponent !== other.exponent) {
      return this.exponent > other.exponent ? sign : -sign;
    }
    if (Math.abs(this.mantissa - other.mantissa) < 1e-12) return 0;
    return this.mantissa > other.mantissa ? 1 : -1;
  }

  public gte(other: number | BigNumber): boolean {
    return this.compare(other) >= 0;
  }

  public gt(other: number | BigNumber): boolean {
    return this.compare(other) > 0;
  }

  public lte(other: number | BigNumber): boolean {
    return this.compare(other) <= 0;
  }

  public lt(other: number | BigNumber): boolean {
    return this.compare(other) < 0;
  }

  public add(otherInput: number | BigNumber): BigNumber {
    const other = BigNumber.from(otherInput);
    if (this.mantissa === 0) return other;
    if (other.mantissa === 0) return this;

    const diff = this.exponent - other.exponent;
    if (diff > 15) return this;
    if (diff < -15) return other;

    if (diff >= 0) {
      return new BigNumber(this.mantissa + other.mantissa / Math.pow(10, diff), this.exponent);
    }
    return new BigNumber(other.mantissa + this.mantissa / Math.pow(10, -diff), other.exponent);
  }

  public sub(otherInput: number | BigNumber): BigNumber {
    const other = BigNumber.from(otherInput);
    if (other.mantissa === 0) return this;
    return this.add(new BigNumber(-other.mantissa, other.exponent));
  }

  public mul(otherInput: number | BigNumber): BigNumber {
    const other = BigNumber.from(otherInput);
    if (this.mantissa === 0 || other.mantissa === 0) return BigNumber.ZERO;
    return new BigNumber(this.mantissa * other.mantissa, this.exponent + other.exponent);
  }

  public div(otherInput: number | BigNumber): BigNumber {
    const other = BigNumber.from(otherInput);
    if (this.mantissa === 0 || other.mantissa === 0) return BigNumber.ZERO;
    return new BigNumber(this.mantissa / other.mantissa, this.exponent - other.exponent);
  }

  public max(otherInput: number | BigNumber): BigNumber {
    const other = BigNumber.from(otherInput);
    return this.gte(other) ? this : other;
  }

  public min(otherInput: number | BigNumber): BigNumber {
    const other = BigNumber.from(otherInput);
    return this.lte(other) ? this : other;
  }

  public floor(): BigNumber {
    if (this.mantissa === 0 || this.exponent >= 15) return this;
    if (this.exponent < 0) return this.mantissa < 0 ? new BigNumber(-1, 0) : BigNumber.ZERO;
    return new BigNumber(Math.floor(this.toNumber()), 0);
  }

  /**
   * 格式化输出：999 -> "999", 1250 -> "1.25K", 1e15 -> "1.00AA"
   */
  public format(decimals = 2): string {
    if (this.mantissa === 0) return '0';
    const sign = this.mantissa < 0 ? '-' : '';
    const absExp = this.exponent;

    if (absExp < 3) {
      const val = Math.abs(this.toNumber());
      if (val >= 100 || Number.isInteger(val)) {
        return `${sign}${Math.floor(val)}`;
      }
      return `${sign}${val.toFixed(1).replace(/\.0$/, '')}`;
    }

    let tier = Math.floor(absExp / 3);
    let scaled = Math.abs(this.mantissa) * Math.pow(10, absExp - tier * 3);
    let numStr = scaled >= 100 ? scaled.toFixed(0) : scaled >= 10 ? scaled.toFixed(1) : scaled.toFixed(decimals);
    if (Number(numStr) >= 1000) {
      tier += 1;
      scaled = 1;
      numStr = scaled.toFixed(decimals);
    }

    if (tier < STANDARD_SUFFIXES.length) {
      return `${sign}${numStr}${STANDARD_SUFFIXES[tier]}`;
    }

    // 超过 T 后转为 AA, AB, ..., AZ, BA...
    const alphaIndex = tier - STANDARD_SUFFIXES.length;
    const first = Math.floor(alphaIndex / 26);
    const second = alphaIndex % 26;
    if (first < 26) {
      const suffix = String.fromCharCode(65 + first) + String.fromCharCode(65 + second);
      return `${sign}${numStr}${suffix}`;
    }

    return `${sign}${Math.abs(this.mantissa).toFixed(2)}e${this.exponent}`;
  }
}
