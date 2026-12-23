/**
 * 脚本参数与功能开关相关的类型定义。
 */

/** Substore/Clash 覆写脚本从 URL hash 接收的原始字符串参数。 */
export interface ScriptArgs {
	grouptype?: string;
	loadbalance?: string;
	ipv6?: string;
	full?: string;
	keepalive?: string;
	fakeip?: string;
	quic?: string;
	regex?: string;
	threshold?: string;
	tun?: string;
	adblock?: string;
	udp?: string;
	/** 链式代理：命中这些关键词的节点会被打上 `dialer-proxy: "前置代理"`（逗号分隔）。 */
	chain?: string;
	/** 链式代理：命中这些 server 地址的节点会被打上 `dialer-proxy`（逗号分隔，精确匹配）。 */
	"chain-server"?: string;
}

/** 地区代理组类型：0=select（手动选择），1=url-test（自动测速），2=load-balance（负载均衡）。 */
export type GroupType = 0 | 1 | 2;

/** 去广告规则来源：0=关闭，1=adrules.top，2=217heidai，3=AWAvenue。 */
export type AdblockSource = 0 | 1 | 2 | 3;

export type ForceUDP = 0 | 1 | 2;

/** 解析后的功能开关集合，下游模块无需再关心参数来源或缺失情况。 */
export interface FeatureFlags {
	groupType: GroupType;
	ipv6Enabled: boolean;
	fullConfig: boolean;
	keepAliveEnabled: boolean;
	fakeIPEnabled: boolean;
	quicEnabled: boolean;
	regexFilter: boolean;
	countryThreshold: number;
	tunEnabled: boolean;
	adblockSource: AdblockSource;
	forceUDP: ForceUDP;
	/** 命中即作为落地节点（打上 `dialer-proxy: "前置代理"`）的节点名关键词。 */
	chainKeywords: string[];
	/** 命中即作为落地节点的 server 地址（精确匹配，节点改名也不失效）。 */
	chainServers: string[];
}
