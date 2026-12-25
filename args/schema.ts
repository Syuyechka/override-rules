/**
 * 参数默认值的唯一来源。
 *
 * 若需修改脚本的默认行为（例如默认开启 IPv6），只需调整此处的取值。
 */
export const ARG_DEFAULTS = {
	// 地区代理组类型：0=select，1=url-test，2=load-balance。
	groupType: 1,
	// 地区节点数量小于该值时不生成地区组（1 = 单节点地区也成组，如只有一台的韩国）。
	countryThreshold: 1,
	// 启用 IPv6 支持。
	ipv6Enabled: false,
	// 输出完整内核配置。
	fullConfig: false,
	// 启用 TCP keep-alive。
	keepAliveEnabled: false,
	// 使用 fake-ip 增强模式。
	fakeIPEnabled: true,
	// 允许 QUIC（UDP 443）流量。
	quicEnabled: false,
	// 使用正则过滤模式。
	regexFilter: false,
	// 启用 TUN 模式。
	tunEnabled: false,
	// 去广告规则来源：0=关闭，1=adrules.top，2=217heidai，3=AWAvenue。
	adblockSource: 3,
	// 节点 udp：0=关闭，1=跟随配置，2=强制开启。
	forceUDP: 1,
	/**
	 * 链式代理：命中「节点名关键词」或「server 地址」的节点会被打上 `dialer-proxy: "前置代理"`，
	 * 从而生成「前置代理」/「落地节点」两组。留空 = 不启用。
	 * 当前：落地节点放「日本-Zouter」+「香港-Wawo | IPV6」+「美国-Buyvm-anytls」（均可选做出口，其余全部节点作为前置候选）。
	 */
	chainKeywords: ["日本-Zouter", "香港-Wawo | IPV6", "美国-Buyvm-anytls"] as string[],
	/**
	 * 按 server:port 打标（精确匹配），节点改名后仍生效；同一台机器有多个入站时必须带端口。
	 * Wawo 同机两入站：23454 = 香港-Wawo | IPV6（落地）、29629 = 香港-Wawo|电信中转（**不**做落地，勿只写 IP）。
	 */
	chainServers: ["216.23.122.158:11160", "2.27.109.92:23454", "209.141.34.182:443"] as string[],
} as const;
