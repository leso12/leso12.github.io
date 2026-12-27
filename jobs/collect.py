#!/usr/bin/env python3
"""채용공고 수집기 (이직 공고 찾기 저녁 작업용).

사용법
  python3 -I collect.py search  cfg.json  > out.json   # 목록 수집
  python3 -I collect.py detail  ids.json  > out.json   # 사람인 공고 본문(앞부분)·마감 여부
  python3 -I collect.py company names.json > out.json  # 사람인 기업 정보(형태·사원수·매출·설립)

cfg.json 예
  {"sites":["saramin","work24","jumpit","linkareer"], "keywords":["AMR","물류자동화"],
   "regions":["서울","경기"], "max_pages":3, "known":["saramin-55921525", ...],
   "career":"exp", "years":1, "edu":null,
   "known_rows":[["saramin-55921525","회사","제목"], ...]}
  - known_rows를 주면 회사·제목이 같은 공고는 새 공고에서 빼고 same에 [known_id ↔ 새 주소]로 준다.
  - career·years·edu를 주면 경력·학력이 안 맞는 공고를 미리 뺀다(표기가 애매하면 남긴다).
  - 출력: posts=새 공고만, seen=이미 아는 공고 중 오늘 다시 보인 id, dropped=미리 뺀 수.
  - known: 이미 보드에 있는 id. 한 페이지가 전부 known이면 그 키워드는 거기서 멈춘다(증분).
잡코리아는 셸에서 막혀 있어 여기서 수집하지 않는다(저녁 작업이 WebFetch로 직접 본다).
인크루트는 robots.txt에서 Claude 수집을 거부하므로 수집하지 않는다. 고용24가 인크루트 등의 공고를 함께 보여 준다.
출력은 UTF-8 JSON. 실패한 곳은 "errors"에 적는다.
"""
import json, re, sys, time, urllib.error, urllib.parse, urllib.request, http.cookiejar
from concurrent.futures import ThreadPoolExecutor

# 브라우저인 척하지 않고 누구인지 밝힌다. 거절하는 사이트는 넣지 않는다.
UA = "JobBoardPersonal/1.0 (+https://leso12.github.io/jobs/)"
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


LONG = {"충청북도": "충북", "충청남도": "충남", "전라북도": "전북", "전라남도": "전남", "경상북도": "경북", "경상남도": "경남",
        "전북특별자치도": "전북", "강원특별자치도": "강원", "제주특별자치도": "제주", "세종특별자치시": "세종"}
GWANGJU = ("동구", "서구", "남구", "북구", "광산구")


def norm_loc(loc):
    """근무지 표기를 '서울 강남구' 꼴로 맞춘다. 통합된 '전남광주'는 구 이름으로 광주/전남을 나눈다."""
    out = []
    for p in re.split(r"\s*[,·/]\s*", norm_space(loc)):
        if not p:
            continue
        for k, v in LONG.items():
            if p.startswith(k):
                p = v + p[len(k):]
        m = re.match(r"전남광주(?:통합특별시)?\s*(.*)$", p)
        if m:
            rest = m.group(1).replace("전체", "").strip()
            p = ("광주 " + rest) if rest.startswith(GWANGJU) else ("전남 " + rest) if rest else "전남광주"
        p = re.sub(r"^(서울|부산|대구|인천|광주|대전|울산)(?:특별시|광역시)", r"\1", p)
        p = re.sub(r"^(경기|강원|제주)도", r"\1", p)
        p = re.sub(r"^(" + "|".join(SIDO) + r")전체", r"\1", p)
        out.append(p.strip())
    # "서울, 구로구"처럼 시·도 뒤에 구만 따로 온 표기는 붙인다
    res = []
    for p in out:
        if res and not p.startswith(tuple(SIDO) + ("전남광주", "재택", "해외", "전국")):
            sido = res[-1].split()[0]
            if res[-1] == sido:
                res[-1] = f"{sido} {p}"
            else:
                res.append(f"{sido} {p}")
        else:
            res.append(p)
    return ", ".join(res)


def region_ok(loc, regions):
    if not regions:
        return True
    loc = loc or ""
    if not loc or "전국" in loc or "지역무관" in loc:
        return True  # 모르면 남겨 두고 저녁 작업이 판단
    if "재택" in regions and "재택" in loc:
        return True
    if "해외" in regions and ("해외" in loc or not any(s in loc for s in SIDO)):
        return True
    # "경기 광주시"가 "광주"(광역시)로 잡히지 않게, 쉼표·가운뎃점으로 나눈 각 근무지의 첫머리만 본다
    parts = [p.strip() for p in re.split(r"[,·/]", loc) if p.strip()]
    if any(p == "전남광주" for p in parts) and ("광주" in regions or "전남" in regions):
        return True
    return any(p.startswith(r) for p in parts for r in regions if r in SIDO)


def career_ok(t, career, years):
    t = (t or "").replace(" ", "")
    if not career or not t or "무관" in t:
        return True
    if career == "new":
        return "신입" in t or not re.search(r"경력", t)
    if "신입" in t and "경력" not in t:
        return False
    if "신입" in t:
        return True
    n = int(years or 0)
    m = re.search(r"(\d+)~(\d+)년", t)
    if m:
        return int(m.group(1)) <= n + 1 and int(m.group(2)) >= n
    m = re.search(r"(\d+)년(↓|이하|미만)", t)
    if m:
        return int(m.group(1)) >= n
    m = re.search(r"(\d+)년", t)
    return int(m.group(1)) <= n + 1 if m else True


def edu_ok(t, edu):
    t = norm_space(t).replace("2~3년", "23년").split("~")[0]  # "초대졸 ~ 대졸"이면 낮은 쪽이 요구 학력
    if not edu or not t or "무관" in t:
        return True
    need = 5 if "박사" in t else 4 if "석사" in t else 2 if re.search(r"초대졸|전문대|2[~,·]?3년", t) else 3 if re.search(r"대졸|대학교", t) else 1 if "고졸" in t or "고등" in t else 0
    return need <= int(edu)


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


# ── 고용24(워크넷) ──
W24 = {"서울": "11000", "부산": "26000", "대구": "27000", "인천": "28000", "광주": "12000", "전남": "12000", "대전": "30000",
       "울산": "31000", "세종": "36110", "경기": "41000", "충북": "43000", "충남": "44000", "경북": "47000", "경남": "48000",
       "제주": "50000", "강원": "51000", "전북": "52000"}


def work24_page(kw, regions, page):
    # 재택·해외를 함께 골랐으면 지역으로 좁히지 않는다
    codes = [] if any(r not in W24 for r in regions) else sorted({W24[r] for r in regions})
    html = get("https://www.work24.go.kr/wk/a/b/1200/retriveDtlEmpSrchList.do?" + urllib.parse.urlencode(
        {"srcKeyword": kw, "region": "|".join(codes), "pageIndex": str(page), "resultCnt": "50", "sortField": "DATE", "sortOrderBy": "DESC"}))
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


# ── 링커리어(신입·인턴) ──
def linkareer_page(kw, regions, page):
    html = get("https://linkareer.com/list/recruit?" + urllib.parse.urlencode({"filterBy_q": kw, "page": str(page)}))
    m = re.search(r'id="__NEXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
    st = json.loads(m.group(1))["props"]["pageProps"].get("__APOLLO_STATE__", {}) if m else {}
    JT = {"NEW": "신입", "EXPERIENCED": "경력", "INTERN": "인턴(신입)", "CONTRACT": "계약직"}
    out = []
    for k, v in st.items():
        if not k.startswith("Activity:") or not v.get("title"):
            continue
        ca = v.get("recruitCloseAt")
        day = time.strftime("%Y-%m-%d", time.gmtime(ca / 1000 + 9 * 3600)) if ca else None
        jt = [JT.get(x, x) for x in v.get("jobTypes") or []]
        out.append({"site": "링커리어", "id": "linkareer-" + str(v["id"]), "url": "https://linkareer.com/activity/" + str(v["id"]),
                    "title": norm_space(v["title"]), "company": v.get("organizationName") or "",
                    "location": ", ".join(r.get("name", "") for r in v.get("regions") or []),
                    "career": "·".join(x for x in jt if x != "계약직"), "edu": "", "emp_type": "계약직" if "계약직" in jt else "",
                    "deadline": day, "deadline_text": day or "상시", "tags": ""})
    return 0, out


SITES = {"linkareer": (linkareer_page, 20), "saramin": (saramin_page, 40), "work24": (work24_page, 50), "jumpit": (jumpit_page, 16)}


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
            x["location"] = norm_loc(x.get("location"))
            x["edu"] = norm_space(x.get("edu"))
            x["career"] = norm_space(x.get("career"))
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
    rows = cfg.get("known_rows", [])  # [[id, 회사, 제목], ...]
    known = set(cfg.get("known", [])) | {r[0] for r in rows}
    mp = max(3, min(8, int(cfg.get("max_pages", 3))))  # 첫 페이지만 보고 끝내지 않게 최소 3
    jobs = [(x, k) for x in sites for k in kws]
    res, errs, seen, dropped = {}, [], set(), 0
    with ThreadPoolExecutor(max_workers=6) as ex:
        for got, e in ex.map(lambda sk: crawl_kw(sk[0], sk[1], regions, mp, known), jobs):
            errs += e
            for x in got:
                if not region_ok(x.get("location"), regions):
                    continue
                if x["id"] in known:
                    seen.add(x["id"])
                    continue
                if not (career_ok(x.get("career"), cfg.get("career"), cfg.get("years")) and edu_ok(x.get("edu"), cfg.get("edu"))):
                    dropped += 1
                    continue
                if x["id"] in res:
                    res[x["id"]]["keyword"] += ", " + x["keyword"] if x["keyword"] not in res[x["id"]]["keyword"] else ""
                else:
                    res[x["id"]] = x
    # 번호는 다르지만 회사·제목이 같은 공고(다른 사이트·재등록·예전 번호)는 새 공고에서 빼고 same으로 알려 준다
    byco = {}
    for r in rows:
        byco.setdefault(co_key(r[1]), []).append(r)
    same, fresh = [], []
    order = {"사람인": 0, "점핏": 1, "링커리어": 2, "고용24": 3}
    for x in sorted(res.values(), key=lambda x: order.get(x["site"], 9)):
        ck = co_key(x["company"])
        old = next((r for r in byco.get(ck, []) if ck and same_title(r[2], x["title"], x["company"])), None)
        if old:
            same.append({"known_id": old[0], "id": x["id"], "site": x["site"], "url": x["url"], "deadline": x.get("deadline"), "deadline_text": x["deadline_text"]})
            continue
        fresh.append(x)
        byco.setdefault(ck, []).append([x["id"], x["company"], x["title"]])
    res = {x["id"]: x for x in fresh}
    stats = {}
    for x in res.values():
        stats[x["site"]] = stats.get(x["site"], 0) + 1
    return {"count": len(res), "by_site": stats, "errors": errs, "seen": sorted(seen), "dropped": dropped, "same": same, "posts": list(res.values())}


def co_key(c):
    return re.sub(r"[^0-9a-z가-힣]", "", re.sub(r"\(주\)|㈜|주식회사|\(유\)|유한회사", "", (c or "").lower()))


def title_key(title, company=""):
    """비교용 제목: 회사 이름(앞에 붙은 것)·법인 표기·공백·기호를 뺀다."""
    t = re.sub(r"\(주\)|㈜|주식회사|\(유\)|유한회사", "", (title or "").lower())
    k, c = re.sub(r"[^0-9a-z가-힣]", "", t), co_key(company)
    return k[len(c):] if c and k.startswith(c) and len(k) > len(c) + 1 else k


def same_title(a, b, company=""):
    """같은 공고 제목인가. 앞의 [태그]가 한쪽에만 있거나, 한쪽이 잘린 경우도 같다고 본다."""
    tags = lambda t: re.sub(r"^(?:\s*[\[(][^\])]*[\])])+", "", t or "")
    A, B = title_key(a, company), title_key(b, company)
    if not A or not B:
        return False
    if A == B:
        return True
    at, bt = re.match(r"\s*[\[(]", a or ""), re.match(r"\s*[\[(]", b or "")
    if bool(at) != bool(bt) and title_key(tags(a), company) == title_key(tags(b), company) and len(title_key(tags(a), company)) >= 6:
        return True
    x, y = sorted((A, B), key=len)
    return len(x) >= 12 and len(x) >= 0.6 * len(y) and y.startswith(x) and bool(re.search(r"(…|\.\.\.|\([^)]*)\s*$", (a if len(A) <= len(B) else b)))


def cmd_match(rows):
    """[[옛 id, 회사, 제목], ...] → [[옛 id, 실제 번호|null, 그 회사 공고 수, 목록을 끝까지 봤나, 못 찾았을 때 그 회사의 현재 제목들], ...]"""
    by = {}
    for r in rows:
        by.setdefault(re.sub(r"\(주\)|㈜|주식회사|\(유\)|유한회사", "", r[1] or "").strip(), []).append(r)

    def one(c):
        try:
            total, items = saramin_page(c, [], 1)
            for p in range(2, min(5, (total + 39) // 40) + 1):
                items += saramin_page(c, [], p)[1]
        except Exception as e:
            return [[r[0], None, type(e).__name__, False, []] for r in by[c]]
        full = total <= 200
        items = [x for x in items if co_key(x["company"]) == co_key(c)]
        out = []
        for r in by[c]:
            hit = [x["id"][8:] for x in items if same_title(r[2], x["title"], c)]
            out.append([r[0], max(hit, key=int) if hit else None, len(items), full, [] if hit else [x["title"] for x in items][:30]])
        return out
    with ThreadPoolExecutor(max_workers=4) as ex:
        return [y for o in ex.map(one, by) for y in o]


def cmd_detail(ids):
    """사람인 id("saramin-번호")나 고용24 공고 url 목록 → 본문 앞부분, 마감 여부(closed: True/False/None=모름)."""
    def w24(u):
        try:
            s = soup(get(u))
            for e in s.select("script,style,header,footer,nav"):
                e.extract()
            t = norm_space(s.get_text(" "))
            i = t.find("직무내용")
            m = re.search(r"wantedAuthNo=(\w+)", u)
            d = re.search(r"접수 기간\s*[\d.]+\s*\([^)]*\)\s*~\s*(\d{4})\.(\d\d)\.(\d\d)", t)
            end = "-".join(d.groups()) if d else None
            today = time.strftime("%Y-%m-%d", time.gmtime(time.time() + 9 * 3600))
            return {"id": "work24-" + (m.group(1) if m else ""), "closed": (end < today) if end else None, "deadline": end,
                    "text": re.sub(r"\s*더보기 접기.*?(?=모집 인원|접수 기간|$)", " ", t[i + 4:], count=1)[:1800].strip() if i >= 0 else ""}
        except Exception as e:
            return {"id": u, "closed": None, "error": type(e).__name__}

    def one(i):
        if "work24.go.kr/" in str(i):
            return w24(str(i))
        rid = re.sub(r"\D", "", str(i))
        try:
            v = get(f"https://www.saramin.co.kr/zf_user/jobs/relay/view?rec_idx={rid}")
# 진행 중이면 제목 끝에 "(D-11)"·"(채용시 마감)" 같은 표시가 있고, 마감되면 없다. 제목을 못 읽으면 None(모름).
            ti = T(soup(v[:20000]).title)
            closed = None if "- 사람인" not in ti else not re.search(
                r"\((?:D-\w+|[^()]*(?:마감|상시|오늘|내일|예정|진행)[^()]*)\)\s*-\s*사람인\s*$", ti)
            d = get(f"https://www.saramin.co.kr/zf_user/jobs/relay/view-detail?rec_idx={rid}&rec_seq=0")
            txt = norm_space(soup(d).get_text(" "))[:1800]
            return {"id": "saramin-" + rid, "closed": closed, "text": txt}
        except urllib.error.HTTPError as e:
            return {"id": "saramin-" + rid, "closed": True if e.code in (404, 410) else None, "error": f"HTTP{e.code}"}
        except Exception as e:
            return {"id": "saramin-" + rid, "closed": None, "error": type(e).__name__}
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
            cand = None  # 이름이 똑같은 회사를 먼저, 없으면 앞부분이 같은 회사
            for it in s.select(".item_corp")[:10]:
                nm = re.sub(r"\(주\)|㈜|주식회사|\(유\)|유한회사|\s", "", T(it.select_one(".corp_name, h2, strong")) or "")
                if nm == q:
                    cand = it; break
                if cand is None and len(nm) >= 3 and (nm.startswith(q) or q.startswith(nm)):
                    cand = it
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
                # 요약 칸은 "20억 5,069만원 매출액"처럼 값이 이름 앞에 온다
                rv = re.search(r"(?:([\d,]+)\s*조)?\s*(?:([\d,]+)\s*억)?\s*(?:[\d,]+\s*만)?\s*원?\s*매출액", summ)
                num = lambda x: int(x.replace(",", "")) if x else 0
                eok = (num(rv.group(1)) * 10000 + num(rv.group(2))) if rv else 0
                rev = f"{eok:,}억" if eok else ""
            KEEP = ["대기업", "중견기업", "중소기업", "외국계", "공기업", "공공기관", "코스피", "코스닥", "코넥스", "유가증권", "벤처", "스타트업"]
            head = [t for t in typ if any(k in t for k in KEEP) and not re.match(r"\d", t)]  # "1000대기업"은 순위 표시라 뺀다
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
    out = {"search": cmd_search, "detail": cmd_detail, "match": cmd_match, "company": cmd_company}[cmd](arg)
    json.dump(out, sys.stdout, ensure_ascii=False, indent=1)
