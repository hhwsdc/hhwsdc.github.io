#!/usr/bin/env python3
"""
HHWSDC 사이트 검색 인덱스 생성 스크립트
=========================================

docs/ 아래의 모든 HTML 페이지(index.html + pages/*.html)를 읽어
제목·설명·헤딩·본문 텍스트를 추출하고, 사이트 검색에 사용되는
docs/assets/search-index.json 파일을 생성한다.

사용법:
    python3 tools/gen_search_index.py

콘텐츠(페이지 본문)를 추가/수정/삭제한 뒤 이 스크립트를 실행하면
검색 결과가 최신 내용으로 갱신된다.

생성된 search-index.json 은 docs/assets/js/main.js 의 전역 검색
기능(우측 상단 돋보기 버튼)이 `/assets/search-index.json` 경로로
로드한다.
"""

import re
import os
import json
import glob
import html

# 이 스크립트의 위치 기준으로 저장소 루트와 docs 경로를 계산 (어디서 실행해도 동작)
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
DOCS = os.path.join(REPO_ROOT, "docs")
OUT = os.path.join(DOCS, "assets", "search-index.json")

# 본문 텍스트 최대 길이(페이지당). 인덱스 용량 과대화 방지.
MAX_BODY = 4000
MAX_HEADINGS = 600


def strip_region(s, tag):
    """<tag ...>...</tag> 블록 제거 (non-greedy, dotall)."""
    return re.sub(r"<%s\b[^>]*>.*?</%s>" % (tag, tag), " ", s, flags=re.S | re.I)


def clean_text(s):
    """script/style/nav/footer/svg 블록과 모든 태그를 제거하고 공백 정리."""
    for t in ("script", "style", "nav", "footer", "svg"):
        s = strip_region(s, t)
    s = re.sub(r"<[^>]+>", " ", s)       # 남은 태그 제거
    s = html.unescape(s)                  # HTML 엔티티 복원
    s = re.sub(r"\s+", " ", s).strip()    # 공백 정리
    return s


def get(pattern, s, default=""):
    m = re.search(pattern, s, flags=re.S | re.I)
    return m.group(1).strip() if m else default


def collect_files():
    """인덱싱 대상 파일 목록: (파일경로, 사이트 절대 URL)."""
    files = []
    idx = os.path.join(DOCS, "index.html")
    if os.path.exists(idx):
        files.append((idx, "/index.html"))
    for p in sorted(glob.glob(os.path.join(DOCS, "pages", "*.html"))):
        name = os.path.basename(p)
        files.append((p, "/pages/" + name))
    return files


def build_entry(path, url):
    with open(path, encoding="utf-8") as f:
        raw = f.read()

    title = get(r"<title>(.*?)</title>", raw)
    title = title.split("|")[0].strip()  # "| HHWSDC ..." 접미사 제거

    desc = html.unescape(get(r'<meta\s+name="description"\s+content="(.*?)"', raw))

    heads = re.findall(r"<h[12][^>]*>(.*?)</h[12]>", raw, flags=re.S | re.I)
    heads = [clean_text(h) for h in heads]
    heads = [h for h in heads if h]
    headings = " · ".join(dict.fromkeys(heads))[:MAX_HEADINGS]

    body = clean_text(raw)[:MAX_BODY]

    return {
        "title": title or os.path.basename(path),
        "url": url,
        "desc": desc,
        "headings": headings,
        "text": body,
    }


def main():
    files = collect_files()
    entries = [build_entry(path, url) for path, url in files]

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(entries, f, ensure_ascii=False, separators=(",", ":"))

    print("생성 완료:", OUT)
    print("인덱싱된 페이지:", len(entries))
    for e in entries:
        print("  %-26s %s" % (e["url"], e["title"]))


if __name__ == "__main__":
    main()
