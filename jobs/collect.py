#!/usr/bin/env python3
"""채용공고 수집기 (이직 공고 찾기 저녁 작업용).

사용법
  python3 -I collect.py search  cfg.json  > out.json   # 목록 수집
  python3 -I collect.py detail  ids.json  > out.json   # 사람인 공고 본문(앞부분)·마감 여부
  python3 -I collect.py company names.json > out.json  # 사람인 기업 정보(형태·사원수·매출·설립)

cfg.json 예
  {"sites":["saramin","incruit","work24","jumpit"], "keywords":["AMR","물류자동화"],
   "regions":["서울","경기"], "max_pages":3, "known":["saramin-55921525", ...]}
  - known: 이미 보드에 있는 id. 한 페이지가 전부 known이면 그 키워드는 거기서 멈춘다(증분).
잡코리아는 셸에서 막혀 있어 여기서 수집하지 않는다(저녁 작업이 WebFetch로 직접 본다).
출력은 UTF-8 JSON. 실패한 곳은 "errors"에 적는다.
"""
import json, re, sys, time, urllib.parse, urllib.request, http.cookiejar
from concurrent.futures import ThreadPoolExecutor

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
REG = {"서울": "101000", "경기": "102000", "광주": "103000", "대구": "104000", "대전": "105000", "부산": "106000",
       "울산": "107000", "인천": "108000", "강원": "109000", "경남": "110000", "경북": "111000", "전남": "112000",
       "전북": "113000", "충북": "114000", "충남": "115000", "제주": "116000", "세종": "118000"}
SIDO = list(REG.keys())
_cj = http.cookiejar.CookieJar()
_op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(_cj))


def get(url, enc=None, tries=2):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "ko-KR,ko;q=0.9"})
            with _op.open(req, timeout=25) as r:
                b = r.read()
                if enc is None:
                    ct = r.headers.get("Content-Type", "")
                    m = re.search(r"charset=([\w-]+)", ct)
                    enc = (m.group(1) if m else "utf-8")
                if enc.lower() in ("euc-kr", "ks_c_5601-1987"):
                    enc = "cp949"
                return b.decode(enc, "ignore")
        except Exception as e:  # noqa
            last = e
            time.sleep(2 + i * 3)
    raise last


def soup(html):
    from bs4 import BeautifulSoup
    return BeautifulSoup(html, "html.parser")


def T(e):
    return e.get_text(" ", strip=True) if e else ""


def norm_space(s):
    return re.sub(r"\s+", " ", s or "").strip()


def region_ok(loc, regions):
    if not regions:
        return True
    loc = loc or ""
    if not loc or loc in ("전국",):
        return True  # 모르면 남겨 두고 저녁 작업이 판단
    if "재택" in regions and "재택" in loc:
        return True
    if "해외" in regions and ("해외" in loc or not any(s in loc for s in SIDO)):
        return True
    return any(loc.startswith(r) or (" " + r) in loc for r in regions if r in SIDO)


# ── 사람인 ──
def saramin_page(kw, regions, page):
    q = {"searchword": kw, "recruitSort": "reg_dt", "recruitPageCount": "40", "recruitPage": str(page)}
    codes = [REG[r] for r in regions if r in REG]
    if codes:
        q["loc_mcd"] = ",".join(codes)
    html = get("https://www.saramin.co.kr/zf_user/search/recruit?" + urllib.parse.urlencode(q))
    s = soup(html)
    total = 0
    m = re.search(r"총\s*([\d,]+)\s*건", T(s.select_one(".cnt_result")))
    if m:
        total = int(m.group(1).replace(",", ""))
    out = []
    for it in s.select("div.item_recruit"):
        rid = it.get("value") or ""
        a = it.select_one("h2.job_tit a")
        if not rid or not a:
            continue
        cond = [T(x) for x in it.select("div.job_condition span")]
        sector = T(it.select_one("div.job_sector"))
        reg = re.search(r"(등록일|수정일)\s*(\d\d/\d\d/\d\d)", sector)
        out.append({
            "site": "사람인", "id": "saramin-" + rid,
            "url": "https://www.saramin.co.kr/zf_user/jobs/relay/view?rec_idx=" + rid,
            "title": norm_space(a.get("title") or T(a)), "company": T(it.select_one("strong.corp_name a")),
            "location": cond[0] if len(cond) > 0 else "", "career": cond[1] if len(cond) > 1 else "",
            "edu": cond[2] if len(cond) > 2 else "", "emp_type": " · ".join(cond[3:]) if len(cond) > 3 else "",
            "deadline_text": T(it.select_one("div.job_date span.date")),
            "tags": re.sub(r"\s*(등록일|수정일).*$", "", sector), "posted": reg.group(2) if reg else "",
        })
    return total, out


# ── 인크루트 ──
def incruit_page(kw, regions, page):
    html = get("https://search.incruit.com/list/search.asp?" + urllib.parse.urlencode(
        {"col": "job", "kw": kw.encode("cp949", "ignore"), "startno": str((page - 1) * 30)}), enc="cp949")
    s = soup(html)
    out = []
    for r in s.select("ul.c_row"):
        a = next((x for x in r.select("a") if "jobpost.asp" in (x.get("href") or "")), None)
        if not a:
            continue
        m = re.search(r"job=(\d+)", a["href"])
        if not m:
            continue
        cols = [T(c) for c in r.select("li")]
        corp = T(r.select_one(".cpname, .cell_first a, a.cpname")) or (cols[0].split(" 관심기업")[0] if cols else "")
        info = " ".join(cols)
        loc = next((p for p in re.findall(r"((?:서울|경기|인천|부산|대구|광주|대전|울산|세종|강원|충북|충남|전북|전남|경북|경남|제주)[^\s]*(?:\s[^\s]+[시군구])?)", info)), "")
        car = (re.search(r"(신입·경력|경력무관|신입|경력\s*\d+년[↑↓]?|경력)", info) or [None])[0] or ""
        edu = (re.search(r"(학력무관|고졸[↑]?|초대졸[↑]?|대졸[↑]?|석사[↑]?|박사[↑]?)", info) or [None])[0] or ""
        dl = (re.search(r"(~\s*\d\d\.\d\d[^\s]*|상시채용|채용시)", info) or [None])[0] or ""
        out.append({"site": "인크루트", "id": "incruit-" + m.group(1),
                    "url": "https://job.incruit.com/jobdb_info/jobpost.asp?job=" + m.group(1),
                    "title": norm_space(a.get("title") or T(a)), "company": norm_space(corp),
                    "location": loc, "career": car, "edu": edu, "emp_type": "", "deadline_text": dl, "tags": ""})
    return 0, out


# ── 고용24(워크넷) ──
def work24_page(kw, regions, page):
    html = get("https://www.work24.go.kr/wk/a/b/1200/retriveDtlEmpSrchList.do?" + urllib.parse.urlencode(
        {"srcKeyword": kw, "pageIndex": str(page), "resultCnt": "50", "sortField": "DATE", "sortOrderBy": "DESC"}))
    s = soup(html)
    out = []
    for tr in s.select("tr[id^=list]"):
        a = tr.select_one("a[href*=empDetailAuthView]")
        if not a:
            continue
        href = a["href"]
        m = re.search(r"wantedAuthNo=([\w]+).*?infoTypeCd=(\w+)", href)
        corp = T(tr.select_one("a.cp_name"))
        chk = tr.select_one("input[type=checkbox]")
        full = (chk.get("value", "").split("|")[3] if chk and chk.get("value", "").count("|") >= 3 else "") or T(a)
        full = re.sub(r"\s*-\s*" + re.escape(corp) + r"\s*$", "", full) if corp else full
        mem = [T(x) for x in tr.select("li.member span")]
        dl = re.search(r"var date\s*=\s*'([\d-]{10})'", str(tr))
        prov = (tr.select_one("img[alt^=정보제공처]") or {}).get("alt", "").replace("정보제공처 ", "") if tr.select_one("img[alt^=정보제공처]") else ""
        out.append({"site": "고용24", "id": "work24-" + (m.group(1) if m else re.sub(r"\W", "", href)[-16:]),
                    "url": "https://www.work24.go.kr" + href.replace("&amp;", "&"),
                    "title": norm_space(full), "company": corp, "location": T(tr.select_one("li.site")),
                    "career": mem[0] if mem else "", "edu": mem[1] if len(mem) > 1 else "", "emp_type": "",
                    "deadline": dl.group(1) if dl and not dl.group(1).startswith("2099") else None,
                    "deadline_text": "채용시까지" if (dl and dl.group(1).startswith("2099")) else (dl.group(1) if dl else ""),
                    "tags": prov, "origin": (m.group(2) if m else "")})
    return 0, out


# ── 점핏(개발 직군) ──
def jumpit_page(kw, regions, page):
    j = json.loads(get("https://jumpit-api.saramin.co.kr/api/positions?" + urllib.parse.urlencode(
        {"keyword": kw, "sort": "reg_dt", "page": str(page)})))
    r = j.get("result") or {}
    out = []
    for p in r.get("positions") or []:
        mn, mx = p.get("minCareer"), p.get("maxCareer")
        car = "신입" if p.get("newcomer") and not mn else (f"경력 {mn}~{mx}년" if mx else f"경력 {mn}년↑" if mn else "경력무관")
        ca = p.get("closedAt") or ""
        out.append({"site": "점핏", "id": f"jumpit-{p.get('id')}", "url": f"https://jumpit.saramin.co.kr/position/{p.get('id')}",
                    "title": norm_space(p.get("title")), "company": p.get("companyName") or "",
                    "location": ", ".join(p.get("locations") or []), "career": car, "edu": "", "emp_type": "",
                    "deadline": None if p.get("alwaysOpen") else (ca[:10] or None),
                    "deadline_text": "상시" if p.get("alwaysOpen") else ca[:10],
                    "tags": ", ".join((p.get("techStacks") or [])[:8]) + (" / " + p.get("jobCategory", "") if p.get("jobCategory") else "")})
    return int(r.get("totalCount") or 0), out


SITES = {"saramin": (saramin_page, 40), "incruit": (incruit_page, 30), "work24": (work24_page, 50), "jumpit": (jumpit_page, 16)}


def crawl_kw(site, kw, regions, max_pages, known):
    fn, per = SITES[site]
    got, errs = [], []
    for page in range(1, max_pages + 1):
        try:
            total, items = fn(kw, regions, page)
        except Exception as e:
            errs.append(f"{site}:{kw}:p{page}:{type(e).__name__}")
            break
        for x in items:
            x["keyword"] = kw
        got += items
        if not items or len(items) < per * 0.5:
            break
        if total and page * per >= total:
            break
        if known and all(x["id"] in known for x in items):
            break  # 증분: 이 페이지가 다 아는 공고
        time.sleep(0.8)
    return got, errs


def cmd_search(cfg):
    sites = [s for s in cfg.get("sites", ["saramin"]) if s in SITES]
    kws = [k for k in cfg.get("keywords", []) if k][:10]
    regions = cfg.get("regions", [])
    known = set(cfg.get("known", []))
    mp = int(cfg.get("max_pages", 3))
    jobs = [(s, k) for s in sites for k in kws]
    res, errs = {}, []
    with ThreadPoolExecutor(max_workers=6) as ex:
        for got, e in ex.map(lambda sk: crawl_kw(sk[0], sk[1], regions, mp, known), jobs):
            errs += e
            for x in got:
                if not region_ok(x.get("location"), regions):
                    continue
                if x["id"] in res:
                    res[x["id"]]["keyword"] += ", " + x["keyword"] if x["keyword"] not in res[x["id"]]["keyword"] else ""
                else:
                    res[x["id"]] = x
    stats = {}
    for x in res.values():
        stats[x["site"]] = stats.get(x["site"], 0) + 1
    return {"count": len(res), "by_site": stats, "errors": errs, "posts": list(res.values())}


def cmd_detail(ids):
    """사람인 rec_idx 목록 → 본문 앞부분, 마감 여부."""
    def one(i):
        rid = re.sub(r"\D", "", str(i))
        try:
            v = get(f"https://www.saramin.co.kr/zf_user/jobs/relay/view?rec_idx={rid}")
            closed = bool(re.search(r"마감된 공고|접수가 마감|채용이 마감|공고가 마감|지원이 마감", v))
            d = get(f"https://www.saramin.co.kr/zf_user/jobs/relay/view-detail?rec_idx={rid}&rec_seq=0")
            txt = norm_space(soup(d).get_text(" "))[:1800]
            return {"id": "saramin-" + rid, "closed": closed, "text": txt}
        except Exception as e:
            return {"id": "saramin-" + rid, "error": type(e).__name__}
    with ThreadPoolExecutor(max_workers=5) as ex:
        return list(ex.map(one, ids[:60]))


def cmd_company(names):
    """회사명 → 사람인 기업정보: 기업형태·사원수·매출·설립연도·주소. size 문자열까지 만들어 준다."""
    def one(n):
        q = re.sub(r"\(주\)|㈜|주식회사|\(유\)|유한회사|\s", "", n)
        if re.search(r"채용대행|헤드헌팅|서치펌|인사컨설팅|HR컨설팅|리쿠르트|커리어$", n):
            return {"name": n, "size": "채용대행(실제 회사 비공개)"}
        try:
            s = soup(get("https://www.saramin.co.kr/zf_user/search/company?" + urllib.parse.urlencode({"searchword": q})))
            cand = None
            for it in s.select(".item_corp")[:5]:
                nm = re.sub(r"\(주\)|㈜|주식회사|\(유\)|유한회사|\s", "", T(it.select_one(".corp_name, h2, strong")) or "")
                if nm and (nm == q or nm.startswith(q) or q.startswith(nm)):
                    cand = it; break
            if not cand:
                return {"name": n, "found": False, "size": "규모 미확인"}
            addr = re.search(r"기업주소\s*(\S+\s\S+)", T(cand))
            link = next((a["href"] for a in cand.select("a") if "company-info/view?csn=" in (a.get("href") or "")), None)
            typ, emp, yr, rev = [], "", "", ""
            if link:
                ci = soup(get("https://www.saramin.co.kr" + link))
                summ = T(ci.select_one(".company_summary"))
                m = re.search(r"기업형태:\s*([^|]+?)(?:\s기업형태|$)", summ)
                if m:
                    typ = [x.strip() for x in m.group(1).split(",") if x.strip()]
                em = re.search(r"([\d,]+)\s*명\s*(?:출처[^사]*)?사원수", summ)
                emp = (em.group(1) + "명") if em else ""
                y = re.search(r"(\d{4})년\s*\d+월\s*\d+일\s*설립", summ)
                yr = y.group(1) if y else ""
                rv = re.search(r"매출액\s*([\d,.]+\s*(?:조\s*)?[\d,.]*\s*억)", T(ci))
                rev = re.sub(r"\s", "", rv.group(1)) if rv else ""
            KEEP = ["대기업", "중견기업", "중소기업", "외국계", "공기업", "공공기관", "코스피", "코스닥", "코넥스", "유가증권", "벤처", "스타트업"]
            head = [t for t in typ if any(k in t for k in KEEP)]
            parts = [" · ".join(head)] if head else []
            if emp: parts.append(emp)
            if rev: parts.append("매출 " + rev)
            if yr: parts.append(yr + "년 설립")
            return {"name": n, "type": head, "employees": emp, "revenue": rev, "founded": yr,
                    "location": addr.group(1) if addr else "", "size": " · ".join(p for p in parts if p) or "규모 미확인"}
        except Exception as e:
            return {"name": n, "error": type(e).__name__, "size": "규모 미확인"}
    with ThreadPoolExecutor(max_workers=5) as ex:
        return list(ex.map(one, names[:80]))


if __name__ == "__main__":
    cmd, path = sys.argv[1], sys.argv[2]
    arg = json.load(open(path, encoding="utf-8"))
    out = {"search": cmd_search, "detail": cmd_detail, "company": cmd_company}[cmd](arg)
    json.dump(out, sys.stdout, ensure_ascii=False, indent=1)
