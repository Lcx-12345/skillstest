from mitmproxy import http
from mitmproxy import ctx
ALLOW_HOSTS = {
    "lf-cdn.trae.com.cn",
    "lf-trae.toscdn.com",
    "console.enterprise.trae.cn",
    "api.enterprise.trae.cn",
    "work.enterprise.trae.cn",
    "trae-console-cdn.trae.volces.com",
    "ide-copilot-online.tos-cn-beijing.volces.com",
    "p11-market.byteimg.com",
    # 火山引擎控制台
    "console.volcengine.com",
    "signin.volcengine.com",
    # 通用域名
    "test-qa-tob-cn-ent.trae.volces.com",
    # TRAE Work
    "test-qa-tob-cn-work.trae.volces.com",
    "internal-api-security.feishu.cn",
    "vcnjg2ofy5xj.feishu.cn",
    "accounts.feishu.cn",
    "feishu.doubao.com",
    "slardar-bd.feishu.cn",
    "mcs-bd.feishu.cn",
    "internal-api-lark-api.feishu.cn",
    "internal-api-security-tenant-probe.feishu.cn",
    "www.feishu.cn",
    "sf3-scmcdn-cn.feishucdn.com",
    "accounts.doubao.com",
    "mcs.doubao.com",
    "www.doubao.com",
    "admin.doubao.com",
    "check-3pcookie.zijieapi.com",
    "mcs.snssdk.com",
    "bits.bytedance.net",
    "iac.byted.org",
    "bytegate.zijieapi.com",
    "v7hfg11g.fn.bytedance.net",
    "proxy-tcc-boe.bytedance.net",
    "proxy-tcc.bytedance.net",
    "cdn-tos.bytedance.net",
    "cdn-tos-cn.bytedance.net",
    "cdn-tos-sg.byteintl.net",
    "cdn-tos-va.byteintl.net",
    "bitsai.bytedance.net",
    "chatverse.bytedance.net",
    "cloudapi.bytedance.net",
    "sf1-scmcdn-cn.feishucdn.com",
    "meego-dr.larkoffice.com",
    "sandbox-bj-a1-gw.enterprise.trae.cn",
    "tnc3-bjlgy.zijieapi.com",
    "p3-icube-feedback-sign.byteimg.com",
    "bytegate-sg.byteintlapi.com",
    "events.launchdarkly.com",
    "clients2.google.com",
    "beacons5.gvt3.com",
    "lf-flow-web-cdn.doubao.com",
    "acnx5lvud8y9.feishu.cn",
    "trae-tob-docs-online.tos-cn-beijing.volces.com",
    "res.volccdn.com/obj/volc-console-fe",
    "signin.volcengine.com",
    "res.gcloudcache.com"
}
# 是否支持 "*.example.com" 形式的通配后缀
ENABLE_WILDCARD = True
# 输出文件：固定两个，多次执行累加
allow_file = "whitelist_allow.txt"
block_file = "whitelist_block.txt"
# 预解析通配后缀，避免每个请求都遍历一遍 ALLOW_HOSTS
WILDCARD_SUFFIXES = tuple(
    d[2:] for d in ALLOW_HOSTS if d.startswith("*.")
) if ENABLE_WILDCARD else ()
def load_seen(path: str) -> set:
    try:
        with open(path, encoding="utf-8") as f:
            return {line.strip() for line in f if line.strip()}
    except FileNotFoundError:
        return set()
# 记录已写过的域名，避免跨次执行重复写盘
allow_seen = load_seen(allow_file)
block_seen = load_seen(block_file)
def is_allowed(host: str) -> bool:
    if host in ALLOW_HOSTS:
        return True
    return bool(WILDCARD_SUFFIXES) and host.endswith(WILDCARD_SUFFIXES)
def record(host: str, seen: set, path: str, tag: str) -> None:
    if host in seen:
        return
    seen.add(host)
    with open(path, "a", encoding="utf-8") as f:
        f.write(host + "\n")
    ctx.log.info(f"{tag}：{host}")
def request(flow: http.HTTPFlow):
    host = flow.request.pretty_host
    if is_allowed(host):
        record(host, allow_seen, allow_file, "✅ 放行")
        return
    record(host, block_seen, block_file, "❌ 拦截")
    flow.kill()