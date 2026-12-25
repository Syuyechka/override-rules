import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildRules } from "../../builders/rules";
import { ruleSets } from "../../data/rule-sets";

describe("buildRules", () => {
	it("未启用 quic 时插入 UDP 443 拦截规则", () => {
		const rules = buildRules({ quicEnabled: false, hasTailscale: false, adblockSource: 0 });
		assert.equal(rules[0], "AND,((DST-PORT,443),(NETWORK,UDP)),REJECT");
	});

	it("启用 quic 时不插入拦截规则", () => {
		const rules = buildRules({ quicEnabled: true, hasTailscale: false, adblockSource: 0 });
		assert.ok(!rules.some((rule) => rule.startsWith("AND,")));
	});

	it("Tailscale 存在时生成对应分流规则", () => {
		const rules = buildRules({ quicEnabled: true, hasTailscale: true, adblockSource: 0 });
		assert.ok(rules.includes("IP-CIDR,100.64.0.0/10,Tailscale,no-resolve"));
		assert.ok(rules.includes("DOMAIN-SUFFIX,ts.net,Tailscale"));
	});

	it("Tailscale 不存在时不生成对应分流规则", () => {
		const rules = buildRules({ quicEnabled: true, hasTailscale: false, adblockSource: 0 });
		assert.ok(!rules.some((rule) => rule.includes("Tailscale")));
	});

	it("所有引用的规则集均已注册", () => {
		const rules = buildRules({ quicEnabled: true, hasTailscale: true, adblockSource: 2 });
		for (const rule of rules) {
			if (!rule.startsWith("RULE-SET,")) continue;
			const key = rule.split(",")[1];
			assert.ok(key in ruleSets, `未注册的规则集: ${key}`);
		}
	});

	it("以 MATCH 收尾", () => {
		const rules = buildRules({ quicEnabled: true, hasTailscale: false, adblockSource: 0 });
		assert.equal(rules.at(-1), "MATCH,Final");
	});

	it("adblock=0 时不包含任何广告拦截规则", () => {
		const rules = buildRules({ quicEnabled: true, hasTailscale: false, adblockSource: 0 });
		assert.ok(!rules.some((rule) => rule.includes("广告拦截")));
	});

	it("俄罗斯站点与 IP 直连，且 GEOSITE 位于 GFWList 之前", () => {
		const rules = buildRules({ quicEnabled: true, hasTailscale: false, adblockSource: 0 });
		const gfwIndex = rules.indexOf("RULE-SET,GFWList,选择代理");
		for (const rule of [
			"GEOSITE,category-ru,DIRECT",
			"GEOSITE,category-bank-ru,DIRECT",
			"GEOSITE,category-gov-ru,DIRECT",
		]) {
			assert.ok(rules.includes(rule), `缺少规则: ${rule}`);
			assert.ok(rules.indexOf(rule) < gfwIndex, `${rule} 应在 GFWList 之前`);
		}
		assert.ok(rules.includes("GEOIP,ru,DIRECT"));
		assert.equal(rules.at(-1), "MATCH,Final");
	});

	it("微博图片/静态域名走新浪微博组，且位于俄罗斯直连之前", () => {
		const rules = buildRules({ quicEnabled: true, hasTailscale: false, adblockSource: 0 });
		const geoipRuIndex = rules.indexOf("GEOIP,ru,DIRECT");
		for (const rule of ["DOMAIN-SUFFIX,sinaimg.cn,新浪微博", "DOMAIN-SUFFIX,sinajs.cn,新浪微博"]) {
			assert.ok(rules.includes(rule), `缺少规则: ${rule}`);
			assert.ok(rules.indexOf(rule) < geoipRuIndex, `${rule} 应在 GEOIP,ru 之前`);
		}
	});

	it("抖音规则集位于 TikTok 之前", () => {
		const rules = buildRules({ quicEnabled: true, hasTailscale: false, adblockSource: 0 });
		const douyinIndex = rules.indexOf("RULE-SET,DouYin,大陆抖音");
		const tiktokIndex = rules.indexOf("RULE-SET,TikTok,TikTok");
		assert.ok(douyinIndex > -1, "缺少 DouYin 规则集规则");
		assert.ok(tiktokIndex > -1, "缺少 TikTok 规则集规则");
		assert.ok(douyinIndex < tiktokIndex, "DouYin 应在 TikTok 之前");
	});

	it("adblock>0 时统一引用 ADBlock 与 AdditionalFilter", () => {
		for (const adblockSource of [1, 2, 3] as const) {
			const rules = buildRules({ quicEnabled: true, hasTailscale: false, adblockSource });
			assert.ok(rules.includes("RULE-SET,ADBlock,广告拦截"));
			assert.ok(rules.includes("RULE-SET,AdditionalFilter,广告拦截"));
		}
	});
});
