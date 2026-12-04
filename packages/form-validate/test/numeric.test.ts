import { describe, it, expect } from "vitest";
import { SPEC_RULES } from "../src";
import { numeric, type NumericContract } from "../src/numeric";
import type { RuleSpec } from "../src/types";

const run = async (spec: RuleSpec, value: unknown) => {
  const r = await spec.validate(value);
  if (r === true) return { ok: true, message: null };
  return { ok: false, message: typeof r === "string" ? r : spec.message };
};

describe("numeric", () => {
  describe("空值放行（非必填语义）", () => {
    const rule = numeric({ kind: "decimal" }, "数值");
    it.each([null, undefined, "", "   "])("空值 %p 放行", async (v) => {
      expect((await run(rule, v)).ok).toBe(true);
    });
  });

  describe("格式校验", () => {
    const integerRule = numeric({ kind: "integer" }, "次数");
    it("合法整数通过", async () => {
      expect((await run(integerRule, "123")).ok).toBe(true);
      expect((await run(integerRule, "-456")).ok).toBe(true);
      expect((await run(integerRule, 789)).ok).toBe(true);
    });
    it("小数在 integer 模式下失败", async () => {
      expect((await run(integerRule, "12.5")).ok).toBe(false);
    });
    it("非数字字符串失败", async () => {
      expect((await run(integerRule, "abc")).ok).toBe(false);
    });
    it("科学计数法不被接受", async () => {
      expect((await run(integerRule, "1e3")).ok).toBe(false);
    });
  });

  describe("小数模式", () => {
    const rule = numeric({ kind: "decimal" }, "温度");
    it("合法小数通过", async () => {
      expect((await run(rule, "123.456")).ok).toBe(true);
      expect((await run(rule, ".5")).ok).toBe(true);
      expect((await run(rule, "-.25")).ok).toBe(true);
      expect((await run(rule, 3.14)).ok).toBe(true);
    });
    it("Infinity 失败", async () => {
      expect((await run(rule, "Infinity")).ok).toBe(false);
    });
  });

  describe("总位数 totalDigits", () => {
    const rule = numeric({ kind: "decimal", totalDigits: 5 }, "数值");
    it("恰好 5 位通过", async () => {
      expect((await run(rule, "12345")).ok).toBe(true);
      expect((await run(rule, "123.45")).ok).toBe(true);
    });
    it("前导零不计入总位数", async () => {
      expect((await run(rule, "00123")).ok).toBe(true);
    });
    it("小于 1 的小数不把占位整数 0 计入总位数", async () => {
      const fractionRule = numeric(
        { kind: "decimal", totalDigits: 3, fractionDigits: 3 },
        "比例",
      );
      expect((await run(fractionRule, ".125")).ok).toBe(true);
      expect((await run(fractionRule, "0.125")).ok).toBe(true);
    });
    it("超位数失败", async () => {
      expect((await run(rule, "123456")).ok).toBe(false);
    });
  });

  describe("小数位数 fractionDigits", () => {
    const rule = numeric({ kind: "decimal", fractionDigits: 2 }, "金额");
    it("小数位不超限通过", async () => {
      expect((await run(rule, "100.5")).ok).toBe(true);
      expect((await run(rule, "100.55")).ok).toBe(true);
    });
    it("小数位超限失败", async () => {
      const r = await run(rule, "100.555");
      expect(r.ok).toBe(false);
      expect(r.message).toContain("小数位数");
    });
  });

  describe("范围校验", () => {
    const closedRule = numeric({ kind: "decimal", min: 0, max: 100 }, "值");
    it("边界值通过（闭区间）", async () => {
      expect((await run(closedRule, 0)).ok).toBe(true);
      expect((await run(closedRule, 100)).ok).toBe(true);
    });
    it("越界失败", async () => {
      expect((await run(closedRule, -1)).ok).toBe(false);
      expect((await run(closedRule, 101)).ok).toBe(false);
    });
    it("开区间 minExclusive/maxExclusive", async () => {
      const openRule = numeric(
        {
          kind: "decimal",
          min: 0,
          max: 100,
          minExclusive: true,
          maxExclusive: true,
        },
        "值",
      );
      expect((await run(openRule, 0)).ok).toBe(false);
      expect((await run(openRule, 100)).ok).toBe(false);
      expect((await run(openRule, 50)).ok).toBe(true);
    });
  });

  describe("消息可读性", () => {
    it("范围失败消息含字段名", async () => {
      const rule = numeric({ kind: "decimal", min: 10 }, "温度");
      const r = await run(rule, "5");
      expect(r.ok).toBe(false);
      expect(r.message).toContain("温度");
      expect(r.message).toContain("10");
    });
  });

  describe("组合契约（对标 SQL DECIMAL(11,3)）", () => {
    const decimalContract: NumericContract = {
      kind: "decimal",
      totalDigits: 11,
      fractionDigits: 3,
      min: 0,
    };
    const rule = numeric(decimalContract, "温度");
    it("合法值通过", async () => {
      expect((await run(rule, "1234.567")).ok).toBe(true);
    });
    it("小数位超 3 位失败", async () => {
      expect((await run(rule, "1.2345")).ok).toBe(false);
    });
    it("负数失败", async () => {
      expect((await run(rule, "-1")).ok).toBe(false);
    });
  });

  describe("契约配置校验", () => {
    it.each([
      [{ totalDigits: 0 }, "totalDigits"],
      [{ fractionDigits: -1 }, "fractionDigits"],
      [{ totalDigits: 2, fractionDigits: 3 }, "fractionDigits"],
      [{ min: Number.NEGATIVE_INFINITY }, "min"],
      [{ max: Number.POSITIVE_INFINITY }, "max"],
      [{ min: 2, max: 1 }, "min"],
    ] as const)("拒绝非法契约 %j", (contract, message) => {
      expect(() => numeric(contract, "值")).toThrow(message);
    });
  });
});

describe("requiredNumber", () => {
  const integerRule = SPEC_RULES.requiredNumber(
    { kind: "integer", min: 1, max: 20 },
    "请填写 1—20 炉",
  );

  it.each([
    null,
    undefined,
    "",
    "  ",
    "1",
    false,
    NaN,
    Infinity,
    -Infinity,
    0,
    1.5,
    21,
  ])("拒绝空白、非数值、非有限数或范围外整数 %p，并保留业务提示", async (value) => {
    expect(await run(integerRule, value)).toEqual({
      ok: false,
      message: "请填写 1—20 炉",
    });
  });

  it("默认只在提交时校验，允许有效的整数边界与最小值零", async () => {
    expect(integerRule).toMatchObject({ required: true, trigger: [] });
    expect((await run(integerRule, 1)).ok).toBe(true);
    expect((await run(integerRule, 20)).ok).toBe(true);
    const nonnegative = SPEC_RULES.requiredNumber(
      { min: 0 },
      "请填写重量",
      "blur",
    );
    expect(nonnegative.trigger).toBe("blur");
    expect((await run(nonnegative, 0)).ok).toBe(true);
    expect((await run(nonnegative, 1e-8)).ok).toBe(true);
    expect((await run(nonnegative, -1e-8)).ok).toBe(false);
  });

  it("沿用小数位数和开区间约束，并保留自定义提示", async () => {
    const rule = SPEC_RULES.requiredNumber(
      { totalDigits: 3, fractionDigits: 2, min: 0, minExclusive: true },
      "请填写正数且最多两位小数",
    );
    expect((await run(rule, 9.99)).ok).toBe(true);
    expect((await run(rule, 99.99)).ok).toBe(false);
    expect((await run(rule, 0)).ok).toBe(false);
    expect(await run(rule, 1.005)).toEqual({
      ok: false,
      message: "请填写正数且最多两位小数",
    });
  });
});
