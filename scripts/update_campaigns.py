# -*- coding: utf-8 -*-
"""케로왕국 체험단 자동 수집기 — 매일 00:00 KST GitHub Actions에서 실행.

Each ``fetch_<site>(today)`` returns a list of normalized item dicts for
campaigns whose application deadline is today (D-0) or tomorrow (D-1), Asia/Seoul.
결과는 ``data/campaigns.json`` 으로 덮어쓴다 (지난 마감 건은 매 실행마다 완전히 사라짐).
기자단과 일반 타지역 방문형은 저장 단계에서 완전히 제외한다.
유아·육아·키즈·청소년 전용, 고양이 전용, 배송형 술·주류, 남성 전용, 틱톡 전용,
사주·신점·타로·운세, 낚시용품, 제품제공 가치가 1만 원 이하인 캠페인(반려동물 제외)도
정규화 단계에서 제외한다.
카테고리는 반려동물 최우선 · 사람이 먹는 영양제(구 건기식) · 기타 순으로 판정한다.
"""
import os
import re
import sys
import json
import html
import time
import datetime
import concurrent.futures as cf

import requests

KST = datetime.timezone(datetime.timedelta(hours=9))
UA = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                  "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept-Language": "ko-KR,ko;q=0.9",
}
UA_JSON = dict(UA, Accept="application/json")

BLOG, CLIP, IF, IR, YT = "blog", "clip", "insta_feed", "insta_reels", "youtube"
TIKTOK = "tiktok"
ALL_CHANNELS = [BLOG, CLIP, IF, IR, YT]
# 수집 단계에서만 쓰는 원본 채널 — 틱톡 전용 캠페인을 판별하기 위해 보관한다.
# 저장 시(build_items)에는 CH_NAMES에 있는 허용 채널만 남는다.
RAW_CHANNELS = ALL_CHANNELS + [TIKTOK]

THREADS = 8


def today_kst():
    return datetime.datetime.now(KST).date()


def _want_dates(today):
    """오늘(D-0) + 내일(D-1) 두 날짜."""
    return {today, today + datetime.timedelta(days=1)}


def _want_iso(today):
    return {d.isoformat() for d in _want_dates(today)}


def _day_tag(date_str, today):
    return "D0" if str(date_str)[:10] == today.isoformat() else "D1"


def _deadline(date_str):
    return f"{str(date_str)[:10]}T23:59:59+09:00"


# --------------------------------------------------------------------------
# helpers
# --------------------------------------------------------------------------

def _get(url, timeout=8, headers=None, allow_redirects=True):
    h = dict(UA)
    if headers:
        h.update(headers)
    return requests.get(url, headers=h, timeout=timeout, allow_redirects=allow_redirects)


def _post(url, data, timeout=8, headers=None):
    h = dict(UA)
    if headers:
        h.update(headers)
    return requests.post(url, data=data, headers=h, timeout=timeout)


def _parallel(fn, seq, workers=THREADS):
    seq = list(seq)
    if not seq:
        return []
    with cf.ThreadPoolExecutor(max(1, min(workers, len(seq)))) as ex:
        return list(ex.map(fn, seq))


def strip_tags(s):
    if not s:
        return ""
    s = re.sub(r"<script.*?</script>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<style.*?</style>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    return re.sub(r"\s+", " ", s).strip()


def int_or_none(v):
    try:
        if v is None:
            return None
        if isinstance(v, (int, float)):
            return int(v)
        s = str(v).replace(",", "").strip()
        return int(float(s)) if s not in ("", "-", "null", "None") else None
    except Exception:
        return None


def parse_kst_datetime_from_ms(ms):
    try:
        return datetime.datetime.fromtimestamp(int(ms) / 1000.0, KST)
    except Exception:
        return None


def parse_iso_to_kst(s):
    if not s:
        return None
    try:
        txt = str(s).strip().replace("Z", "+00:00")
        dt = datetime.datetime.fromisoformat(txt)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=datetime.timezone.utc)
        return dt.astimezone(KST)
    except Exception:
        return None


# ---------------------------- category ------------------------------------

CATEGORIES = ["식품", "생활", "반려동물", "뷰티", "패션", "영양제", "기타"]

# 사람이 먹는 영양제·보조제·건기식 키워드. 반려동물은 classify_category에서 가장 먼저 걸러낸다.
_HEALTH = ["영양제", "건강기능식품", "건강기능식", "건기식", "보조제", "건강보조", "건강식품",
           "비타민", "멀티비타민", "종합비타민", "유산균", "프로바이오틱스", "프리바이오틱스",
           "포스트바이오틱스", "신바이오틱스", "오메가", "오메가3", "알티지",
           "마그네슘", "칼슘", "철분", "아연", "셀레늄", "셀렌", "비오틴", "엽산",
           "루테인", "지아잔틴", "밀크씨슬", "밀크 씨슬", "실리마린", "글루타치온", "멜라토닌",
           "콘드로이친", "글루코사민", "보스웰리아", "코엔자임", "폴리코사놀", "나토키나제",
           "카테킨", "가르시니아", "차전자피", "아르기닌", "시트룰린", "크레아틴",
           "프로틴", "웨이프로틴", "단백질 쉐이크", "단백질쉐이크", "단백질 보충", "단백질보충",
           "홍삼", "흑삼", "흑마늘", "녹용", "침향", "프로폴리스", "스피루리나", "클로렐라",
           "쏘팔메토", "쏘팔", "크릴오일", "콜라겐", "히알루론산", "이너뷰티",
           "다이어트 보조", "다이어트보조", "다이어트정", "컷팅제", "체지방",
           "식이섬유", "크랜베리", "타우린", "마카분말", "마카루트", "마카추출", "석류추출물",
           "락토핏", "락토바실러스", "콤부차", "이뮨", "면역",
           "비타민c", "비타민d", "비타민b", "나이아신", "판토텐산", "망간", "요오드",
           "리포좀", "베르베린", "알라닌", "카르니틴", "우루사",
           # 2026-12-22 — 기타/식품에 새던 사람용 보조제·건강식품 보강 (섭취형만)
           "솔티스", "프로텍션", "바르통", "마그쉐이프", "혈관벽", "본비타", "부종환", "여주환",
           "바이티브", "클린 플로우", "클린플로우", "클린이너프", "자연리셋", "로즈오일",
           "빌베리 부스터", "빌베리부스터", "로트벡쉔", "그로우업 샷", "그로우업샷", "나이트케어",
           "굿나잇티", "딥퍼즈", "루핀베지", "데이번", "라비움", "하와유", "구아바잎"]
# 짧은 영문 약어는 단어 경계로만 본다 (dha→과 일치 방지 등)
_HEALTH_LATIN_RE = re.compile(
    r"(?<![a-z0-9])(?:rtg|msm|coq10|wpi|wpc|bcaa|nmn|dha|epa|sod|d3k2|opc|gaba|ht042)(?![a-z0-9])")
# '효소'는 '발효소금' 같은 단어를 피하려고 앞 글자가 '발'이면 제외
_HEALTH_ENZYME_RE = re.compile(r"(?<!발)효소")
# 먹는 제품이 아닌 '영양제' 오탐: 발톱·손톱·큐티클·속눈썹·헤어·두피·피부·립·바디 영양제 → 뷰티
_TOPICAL_SUPP_RE = re.compile(
    r"(?:발톱|손톱|손발톱|네일|큐티클|속눈썹|눈썹|헤어|두피|모발|모근|탈모|피부|립|바디)\s*영양제"
    r"|큐티클")
# 식물용 영양제·비료 → 생활
_PLANT_FERT_RE = re.compile(r"비료|(?:식물|화분|화초|다육|원예|텃밭|잔디)\s*영양제")
# 구강·분사형은 먹는 영양제가 아님 (프로폴리스 치약·스프레이 등)
_ORAL_CARE_RE = re.compile(r"치약|가글|구강\s*청결|구강청결|치실|(?:프로폴리스|목|인후|구강)\s*스프레이")
_SKIN_FORM_RE = re.compile(
    r"세럼|앰플|에센스|토너|스킨|크림|로션|마스크팩|마스크\s|클렌징|클렌저|세안|스크럽|필링|립스틱|립밤|립글로스|"
    r"쿠션|파운데이션|선크림|썬크림|선스틱|자외선|미스트|패드|오일|밤|워시|샴푸|트리트먼트|"
    r"컨디셔너|네일|향수|메이크업|색조|브로우|아이크림|디퓨저")

_BEAUTY = ["화장품", "스킨", "크림", "세럼", "앰플", "에센스", "토너", "로션", "마스크팩", "마스크 ",
           "클렌징", "클렌저", "립스틱", "립밤", "립글로스", "쿠션", "파운데이션", "선크림", "썬크림",
           "자외선", "향수", "디퓨저", "샴푸", "트리트먼트", "컨디셔너", "바디워시", "바디로션",
           "헤어", "네일", "속눈썹", "왁싱", "피부", "에스테틱", "미용", "뷰티", "화장",
           "아이크림", "패드", "미스트", "보습", "여드름", "두피", "탈모", "토닉", "핸드크림",
           "색조", "메이크업", "젤네일", "펌", "염색", "커트", "클리닉", "피부관리", "눈썹",
           "바디프로필", "헤어샵", "미용실", "마사지", "스파", "사우나", "노스카나", "스킨부스터",
           "필러", "보톡스", "리쥬란", "레이저", "제모", "피어싱", "타투", "세안", "각질", "모공"]
_FOOD = ["식품", "먹거리", "간식", "과자", "음료", "주스", "커피", "차 ", "티백", "맛집",
         "식당", "카페", "디저트", "빵", "케이크", "베이커리", "고기", "한우", "삼겹", "치킨",
         "피자", "떡볶이", "분식", "국밥", "찌개", "반찬", "김치", "쌀", "잡곡",
         "쉐이크", "밀키트", "식사권", "식사", "뷔페", "초밥", "일식", "중식", "양식", "한식",
         "고깃집", "이자카야", "술집", "와인", "맥주", "소주", "칵테일", "생맥주", "포차", "호프",
         "파스타", "스테이크", "돈까스", "라면", "우동", "국수", "칼국수", "해물", "회", "참치",
         "장어", "족발", "보쌈", "순대", "감자탕", "갈비", "곱창", "막창", "닭갈비", "누룽지",
         "빵집", "음식", "요리", "레시피", "과일", "채소", "정육", "수산", "닭가슴살", "도시락",
         "떡", "한과", "젤리", "초콜릿", "아이스크림", "빙수", "스무디", "버블티", "샌드위치",
         "베이글", "도넛", "와플", "마카롱", "푸드", "식음료", "주류", "전통주", "청", "잼"]
_FASHION = ["패션", "의류", "티셔츠", "니트", "맨투맨", "후드", "자켓", "재킷", "코트", "바지",
            "청바지", "원피스", "스커트", "신발", "스니커즈", "운동화", "가방", "백팩",
            "크로스백", "모자", "양말", "속옷", "브라", "팬티", "안경", "선글라스", "시계",
            "주얼리", "귀걸이", "목걸이", "반지", "팔찌", "지갑", "벨트", "스카프", "장갑",
            "수영복", "래쉬가드", "볼캡", "캡모자", "셔츠", "블라우스", "조끼", "가디건",
            "레깅스", "트레이닝", "운동복", "정장", "슈트", "한복", "핸드백", "숄더백",
            "토트백", "파우치", "머리끈", "헤어핀", "선글", "패딩", "점퍼", "무스탕"]
_LIVING = ["생활", "주방", "청소", "세제", "세탁", "섬유유연제", "화장지", "휴지", "수건",
           "욕실", "가전", "가구", "침구", "베개", "이불", "커튼", "러그", "매트", "수납",
           "정리", "공구", "문구", "도서", "책", "장난감", "육아", "아기", "유아", "키즈",
           "캠핑", "여행", "숙박", "호텔", "펜션",
           "리조트", "글램핑", "레저", "스포츠", "운동", "헬스", "요가", "필라테스", "골프",
           "테니스", "등산", "자전거", "주차", "상품권", "이용권", "쿠폰", "구독", "렌탈",
           "인테리어", "소품", "조명", "식기", "컵", "텀블러", "프라이팬", "냄비", "밥솥",
           "공기청정기", "청소기", "가습기", "선풍기", "화분", "식물", "원예", "DIY", "학원",
           "교육", "클래스", "레슨", "상담", "심리", "타로", "사주", "사진", "스튜디오",
           "증명사진", "렌트", "숙소", "호캉스", "데이트", "놀이", "방탈출", "노래방", "PC방",
           "볼링", "오락", "공방", "체험", "클리닉", "병원", "치과", "한의원"]
_PET_DIRECT = ["강아지", "고양이", "반려동물", "반려견", "반려묘", "애견", "애묘",
               "멍냥", "냥이", "댕댕", "댕이", "강쥐", "멍뭉", "멍멍", "캣타워", "캣휴", "배변패드",
               "사료", "하네스", "목줄", "리드줄", "동물병원",
               "중형견", "소형견", "대형견", "노령견", "견주"]
_PET_RE = re.compile(
    r"(강아지|고양이|반려|애견|애묘|댕댕|냥이|멍냥|펫).{0,8}(간식|사료|패드|모래|샴푸|미용|용품|옷|장난감)|"
    r"(배변패드|배변판|고양이\s*모래|두부모래|벤토나이트|캣타워|캣그라스|캣휴|하네스|목줄|리드줄|펫푸드)|"
    r"펫\s?(샵|용품|푸드|프렌즈|시터|호텔|드라이룸|카페|케어|전용|간식|사료|미용|패드|모래|장난감|하우스|보험|약국|용|샴푸|옷|트레이닝|스타일)|"
    r"퍼피\s*(?:연어|사료|간식|용품|오리|닭)|"
    r"superdog|puppy|kitten|(?<![a-z])pets?(?![a-z])|(?<![a-z])dogs?(?![a-z])|(?<![a-z])cats?(?![a-z])")
# 반려동물 간식(트릿·덴탈껌 등) — '베로 동결건조 닭가슴살 트릿'처럼 동물 단어 없이 제품명만 있는 경우 보강
#   · '동결건조 과일칩'·'동결건조 블럭국'·'동결건조 캡슐' 같은 사람 제품은 '트릿'이 없어 걸리지 않는다.
_PET_TREAT_RE = re.compile(
    r"(?:동결건조|냉동건조|수제|자연)\s*[가-힣A-Za-z0-9]{0,10}\s*트릿|"
    r"(?:강아지|고양이|반려|애견|애묘|댕댕|냥이|멍냥|펫|퍼피)\s*[가-힣A-Za-z0-9]{0,10}\s*트릿|"
    r"(?:강아지|고양이|반려|애견|애묘|댕댕|냥이|멍냥|펫|퍼피|개)\s*껌|덴탈\s*껌|덴탈츄")
# 단독 '펫' — 카펫·스니펫·펫토이는 오탐으로 제외
_PET_BARE_RE = re.compile(r"(?<!카)(?<!니)펫(?!토이)")


def contains_reporter(*texts):
    """True when any text marks the campaign as a reporter group (기자단)."""
    t = " ".join([str(x or "") for x in texts])
    return ("기자단" in t) or ("리포터" in t)


def is_reporter_item(it):
    if not isinstance(it, dict):
        return False
    cond = it.get("conditions")
    if isinstance(cond, (list, tuple)):
        cond = " ".join([str(x) for x in cond])
    return contains_reporter(it.get("title"), it.get("offer"), it.get("keywords"), cond)


# --------------------------------------------------------------------------
# 제외 대상 — 유아·육아·출산·키즈·청소년·학생 전용 / 고양이 전용
#   · 제목 + 핵심 제공내역(offer)만 본다. 조건·키워드·상세글의 곁문구는 보지 않는다.
#   · 일반 화장품·색상·향 표현(베이비핑크·베이비파우더·아기피부 등)과
#     "아이들도 좋아하는"·"온가족/유아 안심" 같은 안전성 문구는 제외 판단에 쓰지 않는다.
#   · 반려동물(강아지·고양이 공용 포함) 캠페인은 유아·키즈 문구가 있어도 유지한다.
#   · '학원' 단독은 제외하지 않는다 — 초등·키즈 같은 학생 표현이 성인 가능 신호 없이 함께 있을 때만 제외.
#   · 술·주류는 배송형(big == 'delivery')에만 적용한다 (방문형·구매형은 유지).
# --------------------------------------------------------------------------

# 색상·향 이름으로 쓰이는 '베이비~' / 화장품 표현은 지운 뒤 판단
_BABY_FALSE_FRIENDS_RE = re.compile(
    r"베이비\s*(?:핑크|블루|파우더|페이스|블라썸|로션\s*향|로션향|크림\s*향|크림향|향|오일\s*향|코튼\s*향)"
    r"|아기\s*피부(?:에|에도|용|를)?")
# "아이들도 좋아하는" · "온가족/유아 안심" 같은 단순 안전성 문구
_SAFE_PHRASE_RE = re.compile(
    r"(?:온\s*가족|온가족|아이들|아이|아기|유아|어린이|키즈)\s*(?:도|이|가|은|는)?\s*"
    r"(?:안심|좋아하는|좋아해요|안전한|안전하게|쓸\s*수\s*있는|사용할\s*수\s*있는|가능한)")

# 유아·육아·출산·키즈·청소년·학생 전용 (제목·핵심 제공내역 중심 · '학원' 단독은 제외하지 않음)
_BABY_PATTERNS = [
    r"유아", r"영유아", r"신생아", r"기저귀", r"분유", r"이유식", r"젖병", r"유모차", r"카시트",
    r"육아", r"출산", r"임산부", r"임신", r"태교", r"어린이", r"유치원", r"어린이집",
    r"키즈", r"주니어", r"아동", r"베이비", r"청소년",
    r"초등", r"중등", r"중학", r"고등(?!어)", r"수능", r"입시", r"내신", r"수험생",
    r"학부모", r"방과후", r"독서실", r"스터디카페", r"보습학원", r"논술", r"영재",
    r"아기(?!자기)", r"산모", r"산후(?!기)", r"산전(?!시|수)",
    r"우리아이", r"아이를\s*위한", r"아기를\s*위한", r"성장기\s*아이", r"몬테소리", r"동화책",
    r"돌잔치", r"돌잡이", r"백일\s*(?:상|잔치|선물|사진)",
]
# 학원·학습 캠페인에서 성인도 가능한 표현이 함께 있으면 유지
_ADULT_SIGNAL_RE = re.compile(r"성인|직장인|대학생|누구나|전연령|초보")
_ACADEMY_RE = re.compile(r"학원|학습")
# 사주·타로·운세 상품의 '임신시기' 같은 선택지 문구는 유아 캠페인이 아님
_FORTUNE_RE = re.compile(r"사주|타로|운세|신년운세")
_FORTUNE_SAFE_PATS = (r"임신", r"출산", r"태교")

# 고양이 전용 (강아지 단어가 하나라도 함께 있으면 공용으로 보고 유지)
_CAT_ONLY_PATTERNS = [
    r"고양이", r"냥이", r"냥냥", r"반려묘", r"애묘", r"캣타워", r"캣휠", r"캣닢", r"캣그라스",
    r"캣스틱", r"캣츠(?!\s*아이)", r"락토캣츠", r"츄르", r"집사(?!람|님)", r"묘용", r"노령묘",
    r"길냥이", r"캣맘", r"냥줍", r"고양이\s*(?:모래|사료|간식|장난감|샴푸|옷|하네스|캣타워)",
]
_DOG_PATTERNS = [
    r"강아지", r"반려견", r"멍멍", r"멍뭉", r"댕댕", r"댕이", r"강쥐", r"견용", r"애견", r"도그",
    r"퍼피", r"puppy", r"(?<![a-z])dogs?(?![a-z])", r"견주", r"멍냥", r"superdog",
]


def _strip_false_friends(text):
    t = str(text or "")
    t = _BABY_FALSE_FRIENDS_RE.sub(" ", t)
    t = _SAFE_PHRASE_RE.sub(" ", t)
    return t


def _is_pet_text(text):
    t = str(text or "").lower()
    if any(k in t for k in _PET_DIRECT):
        return True
    if _PET_RE.search(t):
        return True
    if _PET_TREAT_RE.search(t):
        return True
    return bool(_PET_BARE_RE.search(t))


def is_baby_youth_item(it):
    """유아·육아·출산·키즈·청소년·학생 전용 캠페인이면 True."""
    if not isinstance(it, dict):
        return False
    title = _strip_false_friends(it.get("title"))
    offer = _strip_false_friends(it.get("offer"))
    hay = title + " " + offer
    if not hay.strip():
        return False
    # 반려동물 캠페인(강아지·고양이 공용 포함)은 유아·키즈 문구가 있어도 유지
    if it.get("category") == "반려동물" or _is_pet_text(hay):
        return False
    for pat in _BABY_PATTERNS:
        if not re.search(pat, hay):
            continue
        if pat in _FORTUNE_SAFE_PATS and _FORTUNE_RE.search(title):
            continue
        if _ACADEMY_RE.search(hay) and _ADULT_SIGNAL_RE.search(hay):
            continue
        return True
    return False


def is_cat_only_item(it):
    """고양이 전용 캠페인이면 True (강아지·고양이 공용은 False)."""
    if not isinstance(it, dict):
        return False
    hay = str(it.get("title") or "") + " " + str(it.get("offer") or "")
    if any(re.search(p, hay) for p in _DOG_PATTERNS):
        return False
    return any(re.search(p, hay) for p in _CAT_ONLY_PATTERNS)


def excluded_reason(it):
    """제외 사유(고양이 전용·유아·키즈·청소년·술·주류·남성 전용·틱톡 전용·사주·타로·낚시용품·제품제공 1만원 이하) — 해당 없으면 빈 문자열."""
    if is_cat_only_item(it):
        return "고양이 전용"
    if is_baby_youth_item(it):
        return "유아·키즈·청소년"
    if is_alcohol_delivery_item(it):
        return "술·주류(배송형)"
    if is_male_only_item(it):
        return "남성 전용"
    if is_tiktok_only_item(it):
        return "틱톡 전용"
    if is_fortune_item(it):
        return "사주·타로"
    if is_fishing_item(it):
        return "낚시용품"
    if is_low_price_item(it):
        return "제품제공 1만원 이하"
    return ""


# --------------------------------------------------------------------------
# 술·주류 제외 — big == 'delivery'(배송형)에만 적용
#   · 방문형(visit)·구매형(purchase)은 포차·이자카야·주점·술 포함 식당이라도 절대 제외하지 않는다.
#   · 오탐 방지: 시술·수술·기술·예술·미술·마술·화술·서술·진술·술술·술래,
#     논알콜·무알콜·제로알콜, 와인색·와인컬러, '전주점' 같은 지점명의 '주점',
#     '주류 별도·주류 주문시 추가금' 같은 주의 문구, '음료 또는 소주 1병 택1' 같은 음료 선택.
# --------------------------------------------------------------------------
_ALCOHOL_FALSE_FRIENDS_RE = re.compile(
    r"(?:논|무|제로)\s*(?:알코올|알콜)\s*[가-힣A-Za-z]{0,6}|"
    r"와인\s*(?:색|색상|컬러)|"
    r"(?:시술|수술|기술|예술|미술|마술|화술|서술|진술|술술|술래)")
_ALCOHOL_CAUTION_RE = re.compile(
    r"(?:주류|술|맥주|소주|와인|하이볼)[^)\]]{0,24}?(?:별도|부담|추가금|추가\s?요금|불포함|제외)")
_ALCOHOL_CHOICE_RE = re.compile(
    r"(?:음료|콜라|사이다|주스|탄산|에이드)[^,.;/\n]{0,18}(?:또는|or|택\s?1|중\s?택|선택)")
_ALCOHOL_VENUE_PATTERNS = [
    r"포차", r"술집", r"(?<![가-힣])주점", r"요리주점", r"이자카야", r"오뎅바", r"와인바",
    r"칵테일바", r"위스키바", r"루프탑바", r"호프집", r"호프(?![가-힣])", r"맥주집", r"선술집",
]
_ALCOHOL_PRODUCT_PATTERNS = [
    r"소주", r"맥주", r"생맥주", r"수제맥주", r"크래프트\s?비어", r"와인", r"샴페인",
    r"스파클링\s?와인", r"위스키", r"하이볼", r"막걸리", r"동동주", r"전통주", r"증류주",
    r"사케(?!\s?동)", r"고량주", r"보드카", r"데킬라", r"진토닉", r"칵테일", r"리큐르",
    r"주류", r"혼술", r"(?<![시수기예미마화서진술])술(?![술래])",
]


def is_alcohol_delivery_item(it):
    """배송형(big == 'delivery')의 술·주류·술집 캠페인이면 True. 방문형·구매형은 항상 False."""
    if not isinstance(it, dict):
        return False
    if str(it.get("big") or "") != "delivery":
        return False
    hay = str(it.get("title") or "") + " " + str(it.get("offer") or "")
    hay = _ALCOHOL_FALSE_FRIENDS_RE.sub(" ", hay)
    hay = _ALCOHOL_CAUTION_RE.sub(" ", hay)
    if any(re.search(p, hay) for p in _ALCOHOL_VENUE_PATTERNS):
        return True
    if any(re.search(p, hay) for p in _ALCOHOL_PRODUCT_PATTERNS):
        if _ALCOHOL_CHOICE_RE.search(hay):
            return False
        return True
    return False


# --------------------------------------------------------------------------
# 틱톡(TikTok) 전용 제외
#   · 제목·사이트 조건·채널에 틱톡/tiktok이 있으면서 다른 허용 채널
#     (blog·clip·insta_feed·insta_reels·youtube)이 없는 캠페인
#   · 제목상 [틱톡] / 틱톡 전용이면 다른 채널 표기와 상관없이 제외
# --------------------------------------------------------------------------
_TIKTOK_RE = re.compile(r"틱톡|tiktok", re.I)
_TIKTOK_TITLE_ONLY_RE = re.compile(r"\[\s*틱톡\s*\]|틱톡\s*전용|tiktok\s*전용", re.I)


def _as_list(v):
    """raw(콤마 문자열·JSON 문자열)와 campaigns.json(리스트) 모두 리스트로."""
    if isinstance(v, (list, tuple)):
        return [str(x) for x in v if str(x).strip()]
    s = str(v or "").strip()
    if not s:
        return []
    if s.startswith("["):
        try:
            parsed = json.loads(s)
            if isinstance(parsed, list):
                return [str(x) for x in parsed if str(x).strip()]
        except Exception:
            pass
    return [x.strip() for x in s.split(",") if x.strip()]


def is_tiktok_only_item(it):
    """틱톡 전용 캠페인이면 True."""
    if not isinstance(it, dict):
        return False
    title = str(it.get("title") or "")
    if _TIKTOK_TITLE_ONLY_RE.search(title):
        return True
    cond = " ".join(_as_list(it.get("conditions")))
    chans = [c.lower() for c in _as_list(it.get("channels"))]
    hay = " ".join([title, cond, " ".join(chans)])
    if not _TIKTOK_RE.search(hay):
        return False
    # 다른 허용 채널이 하나라도 있으면 유지
    if any(c in ALL_CHANNELS for c in chans):
        return False
    return True


# --------------------------------------------------------------------------
# 남성 전용 제외 — 제목·핵심 제공내역 기준
#   · 남녀공용·남여공용·남녀·커플·유니섹스·공용·2인·여성과 함께 쓰이면 유지
#   · 전남·강남·한남·성남 같은 지명, 남자친구 선물, '골프프로(남자)' 같은
#     사람 성별 설명은 오탐으로 보고 지운 뒤 판단
# --------------------------------------------------------------------------
_MALE_KEEP_RE = re.compile(
    r"남녀\s*공용|남여\s*공용|남녀|남여|커플|유니섹스|unisex|공용|2\s*인|여성|여자|남성\s*/\s*여성|남자\s*/\s*여자|남\s*/\s*여", re.I)
_MALE_FALSE_FRIEND_RE = re.compile(
    r"남자\s*친구|(?:프로|강사|모델|디자이너|사장|원장|대표|코치|선생|기사|직원|담당)\s*[\(（]\s*(?:남자|남성)\s*[\)）]"
    r"|[\(（]\s*(?:남자|남성)\s*[\)）]")
_MALE_LOCATION_RE = re.compile(
    r"전남|강남|한남|성남|남구|남동|남양|남원|남해|남산|남대문|남포|남양주|남지|남면|남영")
_MALE_ONLY_RE = re.compile(
    r"남성\s*전용|남자\s*전용|남성용|남자용|맨즈|포맨|for\s*men|옴므|homme|"
    r"전립선|쏘팔메토|남성활력|남성영양제|남성청결제|남성화장품|남자화장품|"
    r"면도기|전기면도기|쉐이빙|애프터쉐이브|드로즈|남성속옷|남자팬티|남성팬티|"
    r"넥타이|남성정장|남자향수|남성향수|남자눈썹|남성눈썹|남자왁싱|남성왁싱|"
    r"남성제모|남자제모|수염|남성|남자", re.I)


def is_male_only_item(it):
    """남성 전용 캠페인이면 True (남녀공용·여성 동반·지명 등은 False)."""
    if not isinstance(it, dict):
        return False
    hay = str(it.get("title") or "") + " " + str(it.get("offer") or "")
    if not hay.strip():
        return False
    if _MALE_KEEP_RE.search(hay):
        return False
    cleaned = _MALE_FALSE_FRIEND_RE.sub(" ", hay)
    cleaned = _MALE_LOCATION_RE.sub(" ", cleaned)
    return bool(_MALE_ONLY_RE.search(cleaned))


# --------------------------------------------------------------------------
# 사주·신점·타로·운세 / 낚시용품 제외 — 제목·핵심 제공내역 기준
#   · 타로밀크티·타로버블티 등 음식, 인스타로켓(타로 오탐), 릴스·그릴·드릴·
#     아크릴·코릴, 찌개·팔찌·모찌 같은 오탐은 잡지 않는다.
# --------------------------------------------------------------------------
_FORTUNE_EXCLUDE_RE = re.compile(
    r"사주(?!소)|(?<!혁)(?<!통)신점|(?<!스)(?<!행)타로(?!\s*(?:밀크티|버블티|라떼|우유|푸딩|빵|케이크|아이스크림|도넛|스무디|음료|차))|"
    r"(?<!행)운세|점집|(?<!장)(?<!단)(?<!제)(?<!문)점사|무속|부적(?!절|합|격|정|응|임)|작명|궁합")
_FISHING_EXCLUDE_RE = re.compile(
    r"낚시|낚싯대|낚시대|(?<![가-힣a-z])릴(?![가-힣a-z])|(?<![가-힣a-z])찌(?![가-힣a-z])|"
    r"(?<![글블크])루어|미끼|떡밥|피싱|바다낚시|민물낚시|낚시용품|낚시장비")


def is_fortune_item(it):
    """사주·신점·타로·운세 캠페인이면 True (타로밀크티 음식·인스타로켓 오탐 제외)."""
    if not isinstance(it, dict):
        return False
    hay = str(it.get("title") or "") + " " + str(it.get("offer") or "")
    return bool(_FORTUNE_EXCLUDE_RE.search(hay))


def is_fishing_item(it):
    """낚시·낚시용품 캠페인이면 True (릴스·그릴·드릴·아크릴·찌개 같은 오탐 제외)."""
    if not isinstance(it, dict):
        return False
    hay = str(it.get("title") or "") + " " + str(it.get("offer") or "")
    return bool(_FISHING_EXCLUDE_RE.search(hay))


# --------------------------------------------------------------------------
# 제품제공 금액 1만 원 이하 제외 (반려동물 예외)
#   · 원/₩·만원·천원 금액은 실제 제품가·지원금으로 본다.
#   · `P`(포인트)만 있는 price는 링블포인트 같은 보너스 리워드일 수 있어 그대로
#     제품가로 쓰지 않고 offer(제공내역)의 원 금액을 확인한다.
#     - offer에 금액이 있으면 그 금액 기준 (예: "13만원 상당 골프레슨" → 유지)
#     - offer에도 금액이 없으면 가격 미제공 → 유지
#     - 단 제공내역 자체가 포인트인 경우("1,000 포인트", "포인트 지급")는 포인트 가치로 본다
#   · 범위 표기("5,000원~20,000원")는 금액 최댓값 기준: 최댓값 <= 10,000 제외,
#     최댓값 > 10,000 유지. (예: "5,000원~10,000원" 제외, "5,000원~20,000원" 유지)
#   · 가격이 없거나 0원·파싱 불가 → 유지.
#   · category == "반려동물"(또는 반려동물 문구) → 금액과 상관없이 무조건 유지.
# --------------------------------------------------------------------------
_LOW_PRICE_MAX = 10000
_NUM_TOKEN = r"\d[\d,]*(?:\.\d+)?"
_MAN_WON_RE = re.compile(
    r"(?P<man>" + _NUM_TOKEN + r")\s*만(?:\s*(?P<cheon>" + _NUM_TOKEN + r")\s*천)?\s*원")
_CHEON_WON_RE = re.compile(r"(?P<cheon>" + _NUM_TOKEN + r")\s*천\s*원")
_WON_RE = re.compile(r"(?:₩\s*)?(?P<num>" + _NUM_TOKEN + r")\s*원")
_POINT_RE = re.compile(
    r"(?:(?<![A-Za-z])P\s*(?P<p1>\d[\d,]*)|(?P<p2>\d[\d,]*)\s*[Pp](?![A-Za-z])|"
    r"(?P<p3>\d[\d,]*)\s*포인트)")
_BARE_NUM_RE = re.compile(r"\d[\d,]*")


def _price_amounts(text, allow_bare_price=False):
    """문자열에서 (원 금액 목록, 포인트 금액 목록) 추출.

    원/₩·만원·천원은 원 금액, P/포인트는 포인트로 본다.
    allow_bare_price=True 면 단위 없는 숫자도 원 금액으로 본다(price 필드용)."""
    s = str(text or "")
    won, pts = [], []
    if not s.strip():
        return won, pts

    def _num(x):
        try:
            return float(str(x).replace(",", "").rstrip(","))
        except (TypeError, ValueError):
            return None

    for m in _MAN_WON_RE.finditer(s):
        v = _num(m.group("man"))
        if v is None:
            continue
        total = v * 10000
        if m.group("cheon"):
            c = _num(m.group("cheon"))
            if c is not None:
                total += c * 1000
        won.append(int(round(total)))
    for m in _CHEON_WON_RE.finditer(s):
        v = _num(m.group("cheon"))
        if v is not None:
            won.append(int(round(v * 1000)))
    for m in _WON_RE.finditer(s):
        v = _num(m.group("num"))
        if v is not None:
            won.append(int(round(v)))
    for m in _POINT_RE.finditer(s):
        v = _num(m.group("p1") or m.group("p2") or m.group("p3"))
        if v is not None:
            pts.append(int(round(v)))
    if allow_bare_price and not won and not pts:
        for m in _BARE_NUM_RE.finditer(s):
            v = _num(m.group(0))
            if v is not None:
                won.append(int(round(v)))
    return won, pts


def _provision_value(it):
    """제품제공 가치(원) — 가격 정보가 없거나 파악 불가면 None."""
    if not isinstance(it, dict):
        return None
    price = str(it.get("price") or "")
    won, pts = _price_amounts(price, allow_bare_price=True)
    if won:
        return max(won)
    if pts:
        offer = str(it.get("offer") or "")
        owon, _ = _price_amounts(offer)
        if owon:
            return max(owon)
        # 제공내역 자체가 포인트인 캠페인("1,000 포인트", "포인트 지급")만 포인트 가치로 본다.
        # 그 외(예: "윤곽관리" + 링블포인트 4,000P)는 보너스 리워드일 뿐이라 가격 미제공 → 유지.
        if "포인트" in offer:
            return max(pts)
        return None
    return None


def is_low_price_item(it):
    """제품제공 가치가 1만 원 이하(0 < 금액 <= 10,000)인 비반려동물 캠페인이면 True."""
    if not isinstance(it, dict):
        return False
    if it.get("category") == "반려동물":
        return False
    hay = str(it.get("title") or "") + " " + str(it.get("offer") or "")
    if _is_pet_text(hay):
        return False
    amt = _provision_value(it)
    return amt is not None and 0 < amt <= _LOW_PRICE_MAX


def _has_health_hit(t):
    if any(kw.lower() in t for kw in _HEALTH):
        return True
    if _HEALTH_LATIN_RE.search(t):
        return True
    return bool(_HEALTH_ENZYME_RE.search(t))


def classify_category(*texts):
    t = " ".join([str(x) for x in texts if x]).lower()
    if not t:
        return "기타"
    # 1) 반려동물 최우선 (강아지·고양이 겸용 영양제·유산균·간식도 무조건 반려동물)
    if _is_pet_text(t):
        return "반려동물"
    # 2) 먹는 영양제가 아닌 오탐: 식물영양제·비료 → 생활, 바르는 영양제·큐티클 → 뷰티
    if _PLANT_FERT_RE.search(t):
        return "생활"
    if _TOPICAL_SUPP_RE.search(t):
        return "뷰티"
    # 3) 사람이 먹는 영양제·보조제·건기식 — 화장품(바르는 제품)·구강용품은 제외
    if _has_health_hit(t):
        if not (_SKIN_FORM_RE.search(t) and any(kw.lower() in t for kw in _BEAUTY)):
            if not _ORAL_CARE_RE.search(t):
                return "영양제"
    # 4) score the rest
    scores = {"뷰티": 0, "식품": 0, "패션": 0, "생활": 0, "기타": 0}
    for kw in _BEAUTY:
        if kw.lower() in t:
            scores["뷰티"] += 2 if len(kw) > 2 else 1
    for kw in _FOOD:
        if kw.lower() in t:
            scores["식품"] += 2 if len(kw) > 2 else 1
    for kw in _FASHION:
        if kw.lower() in t:
            scores["패션"] += 2 if len(kw) > 2 else 1
    for kw in _LIVING:
        if kw.lower() in t:
            scores["생활"] += 2 if len(kw) > 2 else 1
    order = ["뷰티", "식품", "패션", "생활"]
    best = max(order, key=lambda k: (scores[k], -order.index(k)))
    if scores[best] == 0:
        return "기타"
    return best


# ---------------------------- regions -------------------------------------

_REGION_WORDS = ["서울", "경기", "인천", "부산", "대구", "광주", "대전", "울산", "세종",
                 "강원", "충청", "충남", "충북", "전라", "전남", "전북", "전북특별자치도", "경상",
                 "경남", "경북", "제주", "제주도", "전국"]
_DISTRICTS_BUSAN = ["해운대", "광안리", "서면", "부산진", "동래", "수영", "영도", "기장", "사상",
                    "사하", "금정", "연제", "남구", "북구", "중구", "서구", "동구", "강서",
                    "민락", "센텀", "전포", "서동", "우동", "좌동", "재송", "안락", "명륜",
                    "온천장", "구서", "장산", "용호", "감천", "하단", "초읍", "연산", "거제",
                    "송정", "구포", "화명", "대저", "정관", "일광", "기장"]
# 숙박 키워드 — '스테이크/스테이지/스테이션/스테이플/스테이트' 같은 비숙박 단어를 잡지 않도록 정교하게
_STAY_RE = re.compile(
    r"호텔|모텔|펜션|리조트|풀빌라|게스트하우스|게하|글램핑|캠핑장|카라반|숙박|숙소|한옥\s?스테이|"
    r"스테이(?!크|지|션|플|트|밍|먼|어)|호스텔|민박|에어비앤비|료칸|콘도|호캉스|독채|1박\s?2일|2박\s?3일|1박|2박|조식\s?포함")


def is_stay_text(text):
    return bool(_STAY_RE.search(text or ""))


def region_from_brackets(title):
    """Pull region-looking tokens out of [..] brackets of a title."""
    if not title:
        return ""
    out = []
    for tok in re.findall(r"\[([^\]]{1,24})\]", title):
        parts = [p.strip() for p in re.split(r"[/|\s]+", tok) if p.strip()]
        for p in parts:
            if p in _REGION_WORDS or p in _DISTRICTS_BUSAN:
                if p not in out:
                    out.append(p)
            elif re.fullmatch(r"[가-힣]{2,4}(시|구|군)", p):
                if p not in out:
                    out.append(p)
    return " ".join(out)


# distinctive Busan district / area names (generic 구 names excluded to avoid false hits)
_BUSAN_KEYS = ["부산", "해운대", "광안리", "서면", "부산진", "동래", "수영", "영도", "기장",
               "사상", "사하", "금정", "연제", "민락", "센텀", "전포", "우동", "좌동",
               "재송", "안락", "명륜", "온천장", "구서", "장산", "용호", "감천", "하단",
               "초읍", "연산", "거제", "송정", "구포", "화명", "대저", "정관", "일광",
               "사직", "남포", "광복", "자갈치", "송도", "다대포", "기장", "서동", "범일"]


def compute_visit_kind(big, region, *texts):
    if big != "visit":
        return ""
    r = region or ""
    if "부산" in r:
        return "busan"
    rtoks = [t for t in re.split(r"[\s/]+", r) if t]
    if any(t in _BUSAN_KEYS or any(k in t for k in _BUSAN_KEYS if len(k) > 2) for t in rtoks):
        return "busan"
    title = texts[0] if texts else ""
    br = " ".join(re.findall(r"\[([^\]]{1,30})\]", (title or "")[:120]))
    if "부산" in br or any(k in br for k in _BUSAN_KEYS if len(k) > 2):
        return "busan"
    extra = " ".join([x or "" for x in texts])
    if not r and any(k in extra for k in _BUSAN_KEYS if len(k) > 2):
        return "busan"
    if is_stay_text(extra):
        return "stay"
    return "other"


# ---------------------------- normalization --------------------------------

def make_item(site, ext_id, title, offer="", price="", big="delivery", region="",
              channels=None, category=None, applicants=None, recruit=None,
              deadline="", url="", conditions=None, keywords=""):
    title = (title or "").strip()
    offer = (offer or "").strip()
    if not title:
        title = offer[:60]
    chans = []
    for c in (channels or []):
        if c in RAW_CHANNELS and c not in chans:
            chans.append(c)
    derived = classify_category(title, offer)
    _hay = (title + " " + offer).lower()
    # 사람이 먹는 영양제·반려동물(최우선)·비료→생활·바르는 영양제→뷰티는
    # 사이트가 준 카테고리보다 이 규칙을 우선한다.
    if derived in ("영양제", "반려동물") or _PLANT_FERT_RE.search(_hay) or _TOPICAL_SUPP_RE.search(_hay):
        cat = derived
    else:
        cat = category or derived
    vk = compute_visit_kind(big, region, title, offer)
    conds = []
    if conditions:
        for c in conditions:
            if isinstance(c, (list, tuple)):
                c = {"label": str(c[0]), "value": str(c[1])}
            c2 = str(c).strip()
            if c2:
                conds.append(c2)
    return {
        "key": f"{site}:{ext_id}",
        "site": site,
        "ext_id": str(ext_id),
        "title": title,
        "offer": offer,
        "price": (price or "").strip(),
        "big": big,
        "visit_kind": vk,
        "region": (region or "").strip(),
        "channels": ",".join(chans),
        "category": cat,
        "applicants": applicants,
        "recruit": recruit,
        "deadline": deadline,
        "url": url,
        "conditions": json.dumps(conds, ensure_ascii=False),
        "keywords": (keywords or "").strip(),
    }


def _today_date_str(today):
    return today.isoformat()


def norm_channels_from_text(text):
    t = text or ""
    out = []
    if "블로그" in t or re.search(r"\bblog\b", t, re.I):
        out.append(BLOG)
    if "릴스" in t or "reels" in t.lower():
        out.append(IR)
    if "인스타" in t or "instagram" in t.lower():
        # '인스타' only (when no 릴스 already or together)
        if IR not in out and "릴스" not in t:
            out.append(IF)
        elif IR in out and "인스타" in t and "릴스" not in t:
            out.append(IF)
    if "클립" in t or "clip" in t.lower():
        out.append(CLIP)
    if "유튜브" in t or "youtube" in t.lower() or "쇼츠" in t or "shorts" in t.lower():
        out.append(YT)
    if "틱톡" in t or "tiktok" in t.lower():
        out.append(TIKTOK)
    return out


# ==========================================================================
# 1. 리뷰노트 (reviewnote.co.kr)
#    · 목록은 페이지 HTML의 __NEXT_DATA__가 아니라, 클라이언트가 호출하는
#      /api/v2/campaigns?s=endingSoon&channel=&sort=&categoryId=&city=&page=N API 로 내려온다.
#      (HTML의 __NEXT_DATA__는 쿼리와 무관한 기본 목록 캐시라 12/31·1/1 마감 건만 담겨 였다.)
#    · API는 16건/페이지, 한 조회당 최대 80건(5페이지) 상한이고 마감일 오름차순이다.
#    · 80건 상한에 걸려 내일(D-1) 마감 건이 잘릴 수 있으면 다음 필터
#      (채널 → 유형 → 카테고리 → 지역)로 쪼개 다시 조회한다.
#      80건 미만이거나 80번째 건 마감일이 원하는 범위(오늘·내일) 뒤면 그 조회는 완전하다고 본다.
# ==========================================================================

_RN_API = "https://www.reviewnote.co.kr/api/v2/campaigns"
_RN_HEADERS = {**UA_JSON, "Referer": "https://www.reviewnote.co.kr/campaigns"}
_RN_CAP = 80
_RN_CHANNELS = ["BLOG", "BLOG_CLIP", "INSTAGRAM", "YOUTUBE", "REELS", "TIKTOK", "SHORTS", "CLIP"]
# 기자단(REPORTER·PLATFORM_REPORTER)은 수집 단계에서 뺀다.
_RN_SORTS = ["VISIT", "TAKEOUT", "DELIVERY", "TODAY", "ETC", "PAYBACK"]
# 사이트 필터의 카테고리 (페이지 __NEXT_DATA__의 pageProps.categories)
_RN_CATEGORIES = [
    "3bba0e4e-27f0-4c0b-bd47-cd4ec2976db4",  # 맛집
    "619741f4-0baf-4c02-87e8-64ec391d426a",  # 식품
    "64a90a89-ba0b-459a-9ac4-a066885f5c28",  # 뷰티
    "d1910206-2676-433b-958f-6cb6e7385d1c",  # 여행
    "a280782d-4c63-4060-b643-efbf649e73e7",  # 디지털
    "c6964c11-217a-448a-9062-52fd6f801b41",  # 반려동물
    "bd139b01-8838-4384-8a4a-a8dbf4e3e7c9",  # 기타
]
_RN_CITIES_FALLBACK = ["재택", "서울", "경기", "인천", "강원", "대전", "세종", "충남", "충북",
                       "부산", "울산", "경남", "경북", "대구", "광주", "전남", "전북", "제주"]


def _rn_cities():
    try:
        r = requests.get("https://www.reviewnote.co.kr/api/v2/sidos", headers=_RN_HEADERS, timeout=8)
        names = [str(s.get("name")).strip() for s in (r.json() or []) if s.get("name")]
        if names:
            return names
    except Exception:
        pass
    return list(_RN_CITIES_FALLBACK)


def _rn_label(params):
    """로그용 조회 조합 라벨."""
    parts = ["%s=%s" % (k, params.get(k)) for k in ("channel", "sort", "categoryId", "city")
             if params.get(k)]
    return "&".join(parts) or "s=endingSoon"


def _rn_combo_ok(params):
    """API가 400을 내는 조합을 미리 거른다 — 페이백(PAYBACK) 체험단은 블로그 채널만 조회할 수 있다."""
    if params.get("sort") == "PAYBACK" and params.get("channel") not in (None, "", "BLOG"):
        return False
    return True


def _rn_error_detail(resp):
    try:
        j = resp.json()
        if isinstance(j, dict) and j.get("message"):
            return str(j.get("message"))[:120]
    except Exception:
        pass
    try:
        return (resp.text or "").strip().replace("\n", " ")[:120]
    except Exception:
        return ""


def _rn_query(params, max_want):
    """한 조회의 페이지를 받아 (objects, capped) 반환. 마감일 오름차순이라 범위가 끝나면 중단.

    한 조합이 400 등으로 실패해도 예외를 밖으로 던지지 않고 그 조합만 로그 남기고 건너뛴다
    (단일 조합 오류가 리뷰노트 전체를 0건으로 만들지 않도록 예외 격리).
    이미 받은 페이지의 objects는 보존한다.
    """
    objs = []
    for page in range(0, 8):
        j = None
        for attempt in range(2):
            try:
                r = requests.get(_RN_API, params=dict(params, page=page),
                                 headers=_RN_HEADERS, timeout=8)
                r.raise_for_status()
                j = r.json() or {}
                break
            except requests.HTTPError as e:
                resp = getattr(e, "response", None)
                code = getattr(resp, "status_code", 0) or 0
                if 400 <= code < 500:
                    # 지원하지 않는 조합(예: PAYBACK + 비블로그 채널) — 재시도해도 같은 400이라 바로 건너뛴다
                    sys.stderr.write("[reviewnote] skip %s (HTTP %d %s)\n" % (
                        _rn_label(params), code, _rn_error_detail(resp) if resp is not None else ""))
                    return objs, False
                if attempt:
                    sys.stderr.write("[reviewnote] skip %s after retry (HTTP %d)\n" % (
                        _rn_label(params), code))
                    return objs, False
                time.sleep(0.3)
            except Exception as e:
                if attempt:
                    sys.stderr.write("[reviewnote] skip %s (%s: %s)\n" % (
                        _rn_label(params), type(e).__name__, str(e)[:120]))
                    return objs, False
                time.sleep(0.3)
        if j is None:
            return objs, False
        chunk = j.get("objects") or []
        if not chunk:
            break
        objs.extend(chunk)
        last_dt = parse_iso_to_kst(chunk[-1].get("applyEndAt"))
        if last_dt and last_dt.date().isoformat() > max_want:
            break
        if not j.get("has_more"):
            break
    capped = False
    if len(objs) >= _RN_CAP:
        last_dt = parse_iso_to_kst(objs[-1].get("applyEndAt"))
        if last_dt and last_dt.date().isoformat() <= max_want:
            capped = True
    return objs, capped


def _rn_query_isolated(params, max_want):
    """_rn_query를 감싸 어떤 예외도 단일 조회 조합 밖으로 새지 않게 한다."""
    try:
        return _rn_query(params, max_want)
    except Exception as e:  # noqa
        sys.stderr.write("[reviewnote] skip %s (%s: %s)\n" % (
            _rn_label(params), type(e).__name__, str(e)[:120]))
        return [], False


def fetch_reviewnote(today):
    want = _want_dates(today)
    want_iso = _want_iso(today)
    max_want = max(want_iso)
    found = {}
    frontier = [{"s": "endingSoon"}]
    splits = [("channel", _RN_CHANNELS), ("sort", _RN_SORTS),
              ("categoryId", _RN_CATEGORIES), ("city", None)]
    cities = None
    for level in range(len(splits) + 1):
        frontier = [p for p in frontier if _rn_combo_ok(p)]
        if not frontier:
            break
        results = _parallel(lambda p: _rn_query_isolated(p, max_want), frontier, workers=8)
        nxt = []
        for params, (objs, capped) in zip(frontier, results):
            for o in objs:
                dt = parse_iso_to_kst(o.get("applyEndAt"))
                if dt and dt.date() in want:
                    found.setdefault(o.get("id"), o)
            if capped and level < len(splits):
                key, values = splits[level]
                if values is None:
                    if cities is None:
                        cities = _rn_cities()
                    values = cities
                for v in values:
                    child = dict(params, **{key: v})
                    if not _rn_combo_ok(child):
                        continue
                    nxt.append(child)
        frontier = nxt

    cmap = {"BLOG": [BLOG], "BLOG_CLIP": [BLOG, CLIP], "CLIP": [CLIP],
            "INSTAGRAM": [IF], "REELS": [IR], "SHORTS": [YT], "YOUTUBE": [YT],
            "TIKTOK": [TIKTOK], "PAYBACK_NAVER_STORE": [BLOG], "PAYBACK_NAVER_PLACE": [BLOG]}
    items = []
    for o in found.values():
        sort = o.get("sort") or ""
        if sort in ("REPORTER", "PLATFORM_REPORTER"):
            continue
        dt = parse_iso_to_kst(o.get("applyEndAt"))
        if not dt or dt.date() not in want:
            continue
        # VISIT=방문형, TAKEOUT=구매형, ETC=포장(매장 픽업), PAYBACK=페이백, DELIVERY=배송형
        if sort in ("VISIT", "ETC"):
            big = "visit"
        elif sort in ("TAKEOUT", "PAYBACK"):
            big = "purchase"
        else:
            big = "delivery"
        chans = cmap.get(o.get("channel") or "", [])
        sido = (o.get("sido") or {}).get("name") or ""
        city = o.get("city") or ""
        region = " ".join(dict.fromkeys([x for x in [city, sido] if x]))
        offer = o.get("offer") or ""
        price = ""
        pm = re.search(r"\(([\d,]+)원\)\s*$", offer)
        if pm:
            price = pm.group(1) + "원"
        conds = []
        if o.get("infPoint"):
            conds.append(f"포인트 {int(o.get('infPoint')):,}P")
        if o.get("status"):
            conds.append(str(o.get("status")))
        items.append(make_item(
            "reviewnote", o.get("id"), o.get("title"), offer, price, big, region,
            chans, None, int_or_none(o.get("applicantCount")), int_or_none(o.get("infNum")),
            dt.isoformat(), f"https://www.reviewnote.co.kr/campaigns/{o.get('id')}", conds,
        ))
    return items


# ==========================================================================
# 2. 포포몬 (popomon.com)
# ==========================================================================

_POPO_CS = {
    "BLOG": [BLOG], "BLOG_RECEIPT": [BLOG], "BLOG_GOOGLEREVIEW": [BLOG],
    "BLOG_CONTENT": [BLOG], "BLOG_CLIP": [BLOG, CLIP], "CLIP": [CLIP],
    "CLIP_RECEIPT": [CLIP], "CLIP_GOOGLEREVIEW": [CLIP],
    "REELS": [IR], "REELS_CONTENT": [IR], "REELS_RECEIPT": [IR],
    "INSTAGRAM": [IF], "INSTAGRAM_PICTURE": [IF], "INSTAGRAM_RECEIPT": [IF],
    "INSTAGRAM_CONTENT": [IF], "YOUTUBE": [YT], "SHORTS": [YT],
    "XIAOHONGSHU_GOOGLEREVIEW": [], "THREADS_RECEIPT": [], "COUPANG": [], "ETC": [],
}
_POPO_CT = {"BEAUTY": "뷰티", "FASHION": "패션", "RESTAURANT": "식품", "CAFE": "식품",
            "FOOD": "식품", "LIFE": "생활", "ROOMS": "생활", "LEISURE": "생활", "ETC": "기타",
            "PET": "반려동물", "ANIMAL": "반려동물", "BABY": "생활",
            "HEALTH": "영양제", "HEALTH_FOOD": "영양제", "SUPPLEMENT": "영양제"}


def _popomon_page(off):
    url = ("https://popomon.com/api_p/campaign/fetch_getcampaignlist?"
           f"searchAlign=latest&interestsFilter=ALL&deadlineSoon=Y&pageNum={off}&snsSubFilter=")
    for _ in range(2):
        try:
            r = requests.get(url, headers={**UA, "Referer": "https://popomon.com/campaign"}, timeout=7)
            return r.json().get("data", {}).get("contentsData", []) or []
        except Exception:
            time.sleep(0.2)
    return []


def fetch_popomon(today):
    first = requests.get(
        "https://popomon.com/api_p/campaign/fetch_getcampaignlist?"
        "searchAlign=latest&interestsFilter=ALL&deadlineSoon=Y&pageNum=0&snsSubFilter=",
        headers={**UA, "Referer": "https://popomon.com/campaign"}, timeout=7).json()
    d0 = first.get("data", {}) or {}
    rows = list(d0.get("contentsData", []) or [])
    total = int_or_none(d0.get("campCount")) or len(rows)
    offsets = list(range(12, total, 12))
    for page in _parallel(_popomon_page, offsets, workers=8):
        rows.extend(page)
    today_s = _today_date_str(today)
    want_s = _want_iso(today)
    seen = set()
    items = []
    for o in rows:
        cid = str(o.get("C_idx") or "")
        if not cid or cid in seen:
            continue
        if o.get("C_state") not in (None, "ONGOING"):
            continue
        d_s = str(o.get("C_regi_end_date") or "")[:10]
        if d_s not in want_s:
            continue
        seen.add(cid)
        rt = o.get("C_recruit_type") or ""
        if rt == "reporting":
            continue
        cs = o.get("CS_type") or ""
        chans = _POPO_CS.get(cs)
        if chans is None or (cs == "ETC"):
            chans = norm_channels_from_text(o.get("CS_type__text") or "")
        title = o.get("C_title") or ""
        if contains_reporter(title, o.get("C_provision"), o.get("C_recruit_type__text")):
            continue
        big = {"visiting": "visit", "shipping": "delivery",
               "buyReview": "purchase"}.get(rt, "delivery")
        region = ""
        bm = re.match(r"^\[([^\]]{1,30})\]", title)
        if bm:
            tok = bm.group(1)
            if "배송형" not in tok and "기자단" not in tok and "구매평" not in tok:
                region = tok.replace("/", " ")
        offer = (o.get("C_provision") or "").strip()
        ptxt = (o.get("transformedPrice") or "").strip()
        if not ptxt and int_or_none(o.get("C_provision_price")):
            ptxt = f"{int_or_none(o.get('C_provision_price')):,}원"
        ct = o.get("CT_type") or ""
        cat = _POPO_CT.get(ct)
        if cat in (None, "기타"):
            cat = classify_category(title, offer)
        conds = []
        if o.get("C_regi_start_date"):
            conds.append(f"모집기간 {o.get('C_regi_start_date')} ~ {o.get('C_regi_end_date')}")
        if o.get("C_qualification"):
            conds.append(f"자격 {o.get('C_qualification')}")
        if o.get("C_emergency_recruit") == "Y":
            conds.append("긴급모집")
        items.append(make_item(
            "popomon", cid, title, offer, ptxt, big, region, chans, cat,
            int_or_none(o.get("C_volunteer_count")), int_or_none(o.get("C_choice_count")),
            _deadline(d_s), f"https://popomon.com/campaign/{cid}", conds,
        ))
    return items


# ==========================================================================
# 3. 체험뷰 (chvu.co.kr)
# ==========================================================================

def _chvu_page(p):
    url = ("https://chvu.co.kr/v2/campaigns?category=search&sort=-applicants"
           f"&page={p}&count=100&recruitingOnly=true")
    r = requests.get(url, headers={**UA_JSON, "Referer": "https://chvu.co.kr/campaign"}, timeout=8)
    return r.json()


def fetch_chvu(today):
    first = _chvu_page(1)
    meta = first.get("meta", {}) or {}
    total = int_or_none(meta.get("totalCount")) or 0
    items_raw = list(first.get("data", []) or [])
    pages = (total + 99) // 100
    if pages > 1:
        for d in _parallel(_chvu_page, range(2, pages + 1), workers=5):
            items_raw.extend(d.get("data", []) or [])
    items = []
    seen = set()
    want = _want_dates(today)
    for o in items_raw:
        dt = parse_kst_datetime_from_ms(o.get("closeAt"))
        if not dt or dt.date() not in want:
            continue
        cid = str(o.get("campaignId"))
        if cid in seen:
            continue
        seen.add(cid)
        act = o.get("activity") or ""
        if act == "report":
            continue
        if contains_reporter(o.get("title"), o.get("subtitle")):
            continue
        big = {"visit": "visit", "delivery": "delivery", "purchase": "purchase",
               "misc": "delivery"}.get(act, "delivery")
        ch = o.get("channel") or ""
        ct = o.get("contentType") or "normal"
        if ch == "blog":
            chans = [CLIP] if ct == "short-form" else [BLOG]
        elif ch == "insta":
            chans = [IR] if ct == "short-form" else [IF]
        elif ch == "youtube":
            chans = [YT]
        else:
            chans = []
        reg = o.get("region") or {}
        region = ""
        if isinstance(reg, dict) and reg.get("sido"):
            region = " ".join([x for x in [reg.get("sido"), reg.get("sigungu")] if x])
        if not region:
            region = region_from_brackets(o.get("title") or "")
        conds = []
        if o.get("rewardPoint"):
            conds.append(f"포인트 {int_or_none(o.get('rewardPoint')) or 0:,}P")
        if ct == "short-form":
            conds.append("숏폼")
        if o.get("miscChannel"):
            conds.append(str(o.get("miscChannel")))
        items.append(make_item(
            "chvu", cid, o.get("title"), o.get("subtitle"), "", big, region, chans, None,
            int_or_none(o.get("currentApplicants")), int_or_none(o.get("reviewerLimit")),
            dt.isoformat(), f"https://chvu.co.kr/campaign/{cid}", conds,
        ))
    return items


# ==========================================================================
# 4. 티블 (tble.kr)
# ==========================================================================

def fetch_tble(today):
    r = requests.get(
        "https://www.tble.kr/api/front/campaigns?statusScope=ACTIVE&sort=priority&page=0&size=500",
        headers={**UA_JSON, "Referer": "https://www.tble.kr/"}, timeout=8)
    content = r.json().get("content", []) or []
    items = []
    for o in content:
        dd = int_or_none(o.get("dday"))
        if dd not in (0, 1):
            continue
        if o.get("status") and o.get("status") != "RECRUITING":
            continue
        ct = o.get("campaignType") or ""
        if ct == "PRESS":
            continue
        if contains_reporter(o.get("campaignName"), o.get("productName"), o.get("campaignTypeLabel")):
            continue
        big = {"VISIT": "visit", "RECEIPT": "visit", "REAL": "delivery",
               "PURCHASE": "purchase"}.get(ct, "delivery")
        cht = o.get("channelType") or ""
        chans = {"BLOG": [BLOG], "INSTAGRAM": [IF], "REELS": [IR], "SHORTFORM": [IR],
                 "CLIP": [CLIP], "YOUTUBE": [YT]}.get(cht, [])
        region = ""
        ap = (o.get("addressPrimary") or "").strip()
        if ap:
            parts = ap.split()
            region = " ".join(parts[:2])
        else:
            sd = (o.get("sido") or "").strip()
            sg = (o.get("sigungu") or "").strip()
            if sd and sd not in ("1차지역 선택",):
                region = " ".join([x for x in [sd.split("-")[0], sg] if x])
        if not region:
            region = region_from_brackets(o.get("campaignName") or "")
        price = ""
        rp = int_or_none(o.get("rewardPoint")) or 0
        pp = int_or_none(o.get("productPrice")) or 0
        if rp:
            price = f"{rp:,}P"
        elif pp:
            price = f"{pp:,}원"
        c2 = o.get("category2") or ""
        cat = None
        catmap = {"뷰티샵": "뷰티", "에스테틱/피부": "뷰티", "화장품/코스메틱": "뷰티", "네일/속눈썹": "뷰티",
                  "헤어샵/미용실": "뷰티", "뷰티": "뷰티", "식품": "식품", "한식": "식품", "카페/디저트": "식품",
                  "건강식품": "영양제", "건기식": "영양제", "영양제": "영양제", "맛집": "식품",
                  "생활": "생활", "주방용품": "생활", "기타패션": "패션", "패션": "패션",
                  "신발/가방": "패션", "도서": "생활", "키즈": "생활", "키즈카페/놀이": "생활",
                  "반려동물": "반려동물", "반려동물 서비스(호텔/미용)": "반려동물"}
        cat = catmap.get(c2)
        if not cat:
            cat = classify_category(o.get("campaignName"), o.get("productName"), c2)
        conds = []
        if o.get("campaignTypeLabel"):
            conds.append(f"유형 {o.get('campaignTypeLabel')}")
        if c2:
            conds.append(f"카테고리 {c2}")
        if rp:
            conds.append(f"리워드 {rp:,}P")
        if int_or_none(o.get("selectedCount")):
            conds.append(f"선정 {int_or_none(o.get('selectedCount'))}명")
        items.append(make_item(
            "tble", o.get("campaignId"), o.get("campaignName"), o.get("productName"), price,
            big, region, chans, cat, int_or_none(o.get("appliedCount")),
            int_or_none(o.get("recruitCount")),
            f"{o.get('recruitEndDate')}T23:59:59+09:00"
            if o.get("recruitEndDate") else "", 
            f"https://www.tble.kr/campaigns/{o.get('campaignId')}", conds,
        ))
    return items


# ==========================================================================
# 5. 구구다스 (99das.com)
# ==========================================================================

def fetch_99das(today):
    ymd = today.strftime("%Y%m%d")
    ymd_set = {today.strftime("%Y%m%d"), (today + datetime.timedelta(days=1)).strftime("%Y%m%d")}
    data = {"cmpnDcd": "AMZ027.001", "cmpnKindDcd": "", "type": "cmpnList", "area": "",
            "cate": "", "sns": "", "orderby": "dline", "pageSize": "100", "pageNum": "1",
            "tagId": "cmpnList"}
    r = _post("https://99das.com/amz/list/cmpnList.do", data,
              headers={"X-Requested-With": "XMLHttpRequest", "Referer": "https://99das.com/amz/list/index.do"},
              timeout=8)
    rows = (r.json() or {}).get("list", []) or []
    items = []
    for o in rows:
        dy = str(o.get("recrtEnDy") or "")
        if dy not in ymd_set:
            continue
        dl_date = f"{dy[:4]}-{dy[4:6]}-{dy[6:8]}"
        typ = o.get("cmpnDcdNm") or ""
        if typ == "기자단" or contains_reporter(o.get("cmpnNm"), o.get("oferBrekdn"), o.get("cmpnTagDcd")):
            continue
        big = {"지역": "visit", "제품": "delivery", "서비스": "visit",
               "구매평": "purchase", "이벤트": "delivery"}.get(typ, "delivery")
        kind_eng = (o.get("cmpnKindDcdEngNm") or "").upper()
        kind_nm = o.get("cmpnKindDcdNm") or ""
        chans = []
        if "BLOG" in kind_eng or "블로그" in kind_nm:
            chans = [BLOG]
        elif "INSTA" in kind_eng or "인스타" in kind_nm:
            chans = [IF]
        elif "숏폼" in kind_nm:
            chans = [CLIP]
        elif "유튜브" in kind_nm:
            chans = [YT]
        region = region_from_brackets(o.get("cmpnNm") or "")
        if not region and o.get("cmpnAreaDcdNm"):
            region = str(o.get("cmpnAreaDcdNm")).replace("/", " ")
        conds = []
        if o.get("chnnlNm"):
            conds.append(f"채널 {o.get('chnnlNm')}")
        if o.get("basePointTxt"):
            conds.append(str(o.get("basePointTxt")))
        if o.get("cmpnTagDcd"):
            conds.append(strip_tags(o.get("cmpnTagDcd")))
        items.append(make_item(
            "99das", o.get("cmpnId"), o.get("cmpnNm"), o.get("oferBrekdn"), "", big, region,
            chans, None, int_or_none(o.get("aplyCnt")), int_or_none(o.get("recrtCnt")),
            _deadline(dl_date),
            f"https://99das.com/amz/cmpn/amzCmpnDtl.do?cmpnId={o.get('cmpnId')}", conds,
        ))
    return items


# ==========================================================================
# 6. 택배의여왕 (tqueens.net)
# ==========================================================================

def _tq_big_from_text(t):
    if "방문" in t:
        return "visit"
    if "구매" in t or "페이백" in t:
        return "purchase"
    return "delivery"


def fetch_tqueens(today):
    r = _get("https://tqueens.net/taste?order=dday", timeout=8)
    h = r.text
    cards = re.split(r'<div class="qz-col', h)[1:]
    items = []
    for card in cards:
        dm = re.search(r"qz-badge[^>]*>\s*<strong>\s*(D[^<]+?)\s*</strong>", card)
        dtag = dm.group(1).strip() if dm else ""
        if dtag in ("D'day", "D-day", "D-Day"):
            off = 0
        elif dtag == "D-1":
            off = 1
        else:
            continue
        dl_date = (today + datetime.timedelta(days=off)).isoformat()
        lm = re.search(r'href="(/taste/(\d+))"', card)
        if not lm:
            continue
        cid = lm.group(2)
        tm = re.search(r'<a[^>]*class="qz-dq-card__link[^"]*"[^>]*href="[^"]+"[^>]*title="([^"]+)"', card)
        if not tm:
            tm = re.search(r'title="([^"]+)"', card)
        title = html.unescape(tm.group(1)) if tm else ""
        title = re.sub(r"\s*신청하기\s*$", "", title).strip()
        sub = re.search(r'<p class="qz-body2-kr--line[^>]*color-placeholder[^>]*">(.*?)</p>', card, re.S)
        offer = strip_tags(sub.group(1)) if sub else ""
        badges = [html.unescape(x).strip() for x in re.findall(r"<strong[^>]*>([^<]+)</strong>", card)]
        typem = re.search(r'<strong class="keep-a">\s*([^<]+?)\s*</strong>', card)
        type_text = typem.group(1).strip() if typem else ""
        badge_text = " ".join(badges) + " " + title
        if contains_reporter(type_text, badge_text, offer):
            continue
        big = _tq_big_from_text(type_text or badge_text)
        chans = []
        if "릴스" in badge_text:
            chans.append(IR)
        if "클립" in badge_text:
            chans.append(CLIP)
        if "인스타" in badge_text and "릴스" not in badge_text:
            chans.append(IF)
        if "유튜브" in badge_text or "쇼츠" in badge_text:
            chans.append(YT)
        if "블로그" in badge_text:
            chans.append(BLOG)
        if not chans:
            chans = [BLOG]
        region = region_from_brackets(title)
        conds = []
        if type_text:
            conds.append(f"유형 {type_text}")
        items.append(make_item(
            "tqueens", cid, title, offer, "", big, region, chans, None, None, None,
            _deadline(dl_date), f"https://tqueens.net/taste/{cid}", conds,
        ))
    return items


# ==========================================================================
# 7. 디너의여왕 (dinnerqueen.net)
# ==========================================================================

_DQ_VISIT_TOKENS = ("맛집", "지역", "배달", "여가", "뷰티", "카페", "문화", "스터디", "운동")


def fetch_dinnerqueen(today):
    # order=dday <- 오늘까지(D-0), order=new <- '1일 남음'(D-1) 카드가 섞여 있음
    pages = _parallel(lambda u: _get(u, timeout=8).text,
                      ["https://dinnerqueen.net/taste?order=dday",
                       "https://dinnerqueen.net/taste?order=new"], workers=2)
    items = []
    seen = set()
    for h in pages:
      cards = re.split(r'<div class="qz-dq-card(?!__)', h)[1:]
      for card in cards:
        dm = re.search(r'class="dday[^"]*"[^>]*>(.*?)</p>', card, re.S)
        dtxt = strip_tags(dm.group(1)).replace(" ", "") if dm else ""
        if "오늘까지" in dtxt:
            off = 0
        elif dtxt.startswith("1일남음"):
            off = 1
        else:
            continue
        dl_date = (today + datetime.timedelta(days=off)).isoformat()
        lm = re.search(r'href="(/taste/(\d+))"', card)
        if not lm:
            continue
        cid = lm.group(2)
        if cid in seen:
            continue
        seen.add(cid)
        tm = re.search(r'title="([^"]+)"', card)
        title = html.unescape(tm.group(1)) if tm else ""
        title = re.sub(r"\s*신청하기\s*$", "", title).strip()
        if not title:
            t2 = re.search(r'<p class="qz-body2-kr ellipsis color-title w-600">(.*?)</p>', card, re.S)
            title = strip_tags(t2.group(1)) if t2 else ""
        sub = re.search(r'<p class="qz-caption-kr color-placeholder[^"]*">(.*?)</p>', card, re.S)
        offer = strip_tags(sub.group(1)) if sub else ""
        badges = [html.unescape(x).strip() for x in re.findall(r"<strong[^>]*>([^<]+)</strong>", card)]
        badge_text = " ".join(badges)
        full_text = badge_text + " " + title
        if contains_reporter(full_text, offer):
            continue
        big = "delivery"
        if any(k in badge_text.split() for k in _DQ_VISIT_TOKENS) or any(f"[{k}]" in title for k in _DQ_VISIT_TOKENS):
            big = "visit"
        if "배송" in badge_text:
            big = "delivery"
        if "페이백" in full_text:
            big = "purchase"
        chans = []
        if "릴스" in full_text:
            chans.append(IR)
        if "클립" in full_text:
            chans.append(CLIP)
        if "인스타" in full_text and "릴스" not in full_text:
            chans.append(IF)
        if "유튜브" in full_text or "쇼츠" in full_text:
            chans.append(YT)
        if "블로그" in full_text:
            chans.append(BLOG)
        if not chans:
            chans = [BLOG]
        ap = re.search(r'<p class="apply_badge[^"]*">(.*?)</p>', card, re.S)
        applicants = recruit = None
        if ap:
            m2 = re.search(r"신청\s*(\d+)\s*/\s*(\d+)", strip_tags(ap.group(1)))
            if m2:
                applicants = int(m2.group(1))
                recruit = int(m2.group(2))
        if applicants is None:
            m2 = re.search(r"신청\s*(\d+)\s*/\s*(\d+)", strip_tags(card))
            if m2:
                applicants = int(m2.group(1))
                recruit = int(m2.group(2))
        region = region_from_brackets(title)
        conds = []
        pm = re.search(r"\+?\s*([\d,]+)\s*P", badge_text)
        if pm and "포인트" in badge_text:
            conds.append(f"포인트 +{pm.group(1)}P")
        if "프리미엄" in badge_text:
            conds.append("프리미엄 캠페인")
        items.append(make_item(
            "dinnerqueen", cid, title, offer, "", big, region, chans, None, applicants,
            recruit, _deadline(dl_date),
            f"https://dinnerqueen.net/taste/{cid}", conds,
        ))
    return items


# ==========================================================================
# 8. 링블 (ringble.co.kr)
# ==========================================================================

def _ringble_rsc(html_text):
    pushes = re.findall(r'self\.__next_f\.push\(\[1,"(.*?)"\]\)</script>', html_text, re.S)
    out = []
    for p in pushes:
        try:
            out.append(json.loads('"' + p + '"'))
        except Exception:
            pass
    return "".join(out)


def _ringble_rsc_stat(rsc, cid):
    """Find applicants/recruit for a card whose stat was streamed via template."""
    for m in re.finditer(r'"href":"/campaign/' + re.escape(str(cid)) + r'"', rsc):
        seg = rsc[m.start(): m.start() + 6000]
        g = re.search(r'"rn-got","children":\["신청 ",\["\$","b",null,\{"children":"(\d+)"\}\]," / ","(\d+)","명"\]', seg)
        if g:
            return int(g.group(1)), int(g.group(2))
    return None, None


def fetch_ringble(today):
    urls = ["https://www.ringble.co.kr/list/closing?today=1&page=1",
            "https://www.ringble.co.kr/list/closing?today=1&page=2"] + \
           [f"https://www.ringble.co.kr/list/new?page={p}" for p in range(1, 6)]
    pages = _parallel(lambda u: _get(u, timeout=8).text, urls, workers=4)
    items = []
    seen = set()
    for h in pages:
        rsc = None
        cards = re.findall(r'<a class="rn-k" href="/campaign/(\d+)">(.*?)</a>', h, re.S)
        for cid, body in cards:
            if cid in seen:
                continue
            dm = re.search(r'class="rn-due[^"]*">\s*([^<]+?)\s*<', body)
            due = strip_tags(dm.group(1)) if dm else ""
            if "오늘 마감" in due:
                off = 0
            elif due.startswith("1일 남음"):
                off = 1
            else:
                continue
            dl_date = (today + datetime.timedelta(days=off)).isoformat()
            seen.add(cid)
            kind = (re.search(r'class="rn-kind">([^<]*)<', body) or [None, ""])[1].strip()
            if kind == "기자단":
                continue
            media = [html.unescape(x).strip() for x in re.findall(r'class="rn-media[^"]*">([^<]*)<', body)]
            rd = (re.search(r'class="rn-rd[^"]*">([^<]*)<', body) or [None, ""])[1].strip()
            h3 = re.search(r'<h3 title="([^"]*)"', body)
            title = html.unescape(h3.group(1)) if h3 else ""
            om = re.search(r'<p class="rn-o">(.*?)</p>', body, re.S)
            offer = strip_tags(om.group(1)) if om else ""
            gm = re.search(r'<span class="rn-got">신청 <b>(\d+)</b>\s*/\s*(?:<!-- -->)?(\d+)(?:<!-- -->)?명', body)
            applicants = recruit = None
            if gm:
                applicants, recruit = int(gm.group(1)), int(gm.group(2))
            else:
                if rsc is None:
                    rsc = _ringble_rsc(h)
                applicants, recruit = _ringble_rsc_stat(rsc, cid)
            ptm = re.search(r'<div class="rn-pt rn-num">(.*?)</div>', body, re.S)
            price = strip_tags(ptm.group(1)) if ptm else ""
            if contains_reporter(title, offer):
                continue
            big = {"제품": "delivery", "방문": "visit", "구매평": "purchase",
                   "인스타": "delivery"}.get(kind, "delivery")
            chans = norm_channels_from_text(" ".join(media))
            if not chans:
                chans = [BLOG]
            region = region_from_brackets(title)
            conds = []
            if rd:
                conds.append(f"{rd}")
            if kind:
                conds.append(f"유형 {kind}")
            items.append(make_item(
                "ringble", cid, title, offer, price, big, region, chans, None, applicants,
                recruit, _deadline(dl_date),
                f"https://www.ringble.co.kr/campaign/{cid}", conds,
            ))
    return items


# ==========================================================================
# 9/10. 리얼리뷰 (real-review.kr) / 블로그주민센터 (from-blog.com)
# ==========================================================================

def _reviewerns_cards(html_text):
    parts = re.split(r'<div class="l-project-ls__li"', html_text)[1:]
    out = []
    for p in parts:
        pid = re.search(r'data-project-id="(\d+)"', p)
        st = re.search(r'_o-recruitment-status" data-status="(\w+)"', p)
        if not pid or not st:
            continue
        if st.group(1) != "last":
            continue
        title_m = re.search(r'class="_o-title"[^>]*href="([^"]+)"[^>]*>(.*?)</a>', p, re.S)
        if not title_m:
            title_m = re.search(r'class="_o-title"[^>]*>(.*?)</a>', p, re.S)
        href = title_m.group(1) if title_m and title_m.lastindex and title_m.lastindex >= 2 else ""
        if not href:
            hm = re.search(r'class="_o-title"[^>]*href="([^"]+)"', p)
            href = hm.group(1) if hm else ""
        title = strip_tags(title_m.group(title_m.lastindex)) if title_m else ""
        lab_visit = re.search(r'_o-label--visit"[^>]*>\s*(?:<i[^>]*></i>)?\s*([^<]*)', p)
        lab_ship = re.search(r'_o-label--shipping"', p)
        lab_pay = re.search(r'_o-label--payback"', p)
        lab_recr = re.search(r'_o-label--recruitment"[^>]*>\s*(?:<i[^>]*></i>)?\s*모집\s*(\d+)', p)
        region = strip_tags(lab_visit.group(1)).strip() if lab_visit else ""
        if lab_pay:
            big = "purchase"
        elif lab_visit:
            big = "visit"
        else:
            big = "delivery"
        out.append({
            "pid": pid.group(1), "href": href, "title": title, "region": region,
            "big": big, "recruit": int(lab_recr.group(1)) if lab_recr else None,
        })
    return out


def _rr_detail(card):
    """Fetch detail page for real-review to extract offer / channel / conditions."""
    detail = {"offer": "", "chans": [], "conds": [], "keywords": ""}
    try:
        r = _get(card["href"], timeout=7)
        h = r.text
        hh = re.sub(r"<style.*?</style>", " ", h, flags=re.S)
        hh = re.sub(r"<script.*?</script>", " ", hh, flags=re.S)
        raw_text = html.unescape(re.sub(r"<[^>]+>", "\n", hh))
        lines = [l.strip() for l in raw_text.split("\n") if l.strip()]
        def section(name):
            for i, l in enumerate(lines):
                if l.startswith("|") and name in l and len(l) < 20:
                    out = []
                    for nxt in lines[i + 1:]:
                        if nxt.startswith("| "):
                            break
                        out.append(nxt)
                    return " ".join(out)
            return ""
        offer = section("제공")
        info = section("인원")
        mission = section("미션")
        extra = ""
        for i, l in enumerate(lines):
            if l.startswith("| 추가안내"):
                extra = " ".join(lines[i + 1: i + 8])
                break
        detail["offer"] = re.sub(r"\s+", " ", offer)[:300]
        detail["chans"] = norm_channels_from_text(" ".join([info, offer, h[:0]]))
        if not detail["chans"]:
            # look at the 매체/인원 lines only
            detail["chans"] = norm_channels_from_text(info)
        if not detail["chans"]:
            detail["chans"] = [BLOG]
        conds = []
        if info:
            conds.append("인원/일정 " + re.sub(r"\s+", " ", info)[:200])
        if mission and mission not in ("-",):
            conds.append("미션 " + re.sub(r"\s+", " ", mission)[:200])
        if extra:
            conds.append(re.sub(r"\s+", " ", extra)[:200])
        detail["conds"] = conds
    except Exception:
        pass
    return detail


def _fetch_reviewerns(site, base, today):
    r = _get(f"{base}/explore/?sort=recruit_end", timeout=8)
    cards = _reviewerns_cards(r.text)
    details = _parallel(_rr_detail, cards, workers=8) if site == "real-review" else [None] * len(cards)
    items = []
    for card, det in zip(cards, details):
        offer = det["offer"] if det else ""
        chans = det["chans"] if det else [BLOG]
        conds = det["conds"] if det else []
        if contains_reporter(card.get("title"), offer):
            continue
        items.append(make_item(
            site, card["pid"], card["title"], offer, "", card["big"], card["region"], chans,
            None, None, card["recruit"], f"{today.isoformat()}T23:59:59+09:00",
            card["href"], conds,
        ))
    return items


def fetch_realreview(today):
    return _fetch_reviewerns("real-review", "https://www.real-review.kr", today)


def fetch_fromblog(today):
    return _fetch_reviewerns("from-blog", "https://www.from-blog.com", today)


# ==========================================================================
# 11. 리뷰통 (reviewtong.co.kr)
# ==========================================================================

def _reviewtong_parse(h, page_kind):
    out = []
    blocks = h.split('<div class="campaignBox">')[1:]
    for b in blocks:
        href = re.search(r'href="([^"]*idx=(\d+)[^"]*)"', b)
        if not href:
            continue
        idx = href.group(2)
        dd = re.search(r"D-(\d+)일|D-Day", b)
        if not dd:
            if re.search(r"오늘마감", b):
                off = 0
            else:
                continue
        elif dd.group(0) in ("D-Day", "D-0일"):
            off = 0
        else:
            off = int(dd.group(1))
            if off not in (0, 1):
                if re.search(r"오늘마감", b):
                    off = 0
                else:
                    continue
        title = strip_tags((re.search(r"<h6>(.*?)</h6>", b, re.S) or [None, ""])[1])
        prd = strip_tags((re.search(r'<p class="campaignPrd">(.*?)</p>', b, re.S) or [None, ""])[1])
        btns = re.search(r'<p class="btns">(.*?)</p>', b, re.S)
        btn_txt = strip_tags(btns.group(1)) if btns else ""
        imgs = re.findall(r'<img[^>]*alt="([^"]*)"', btns.group(1)) if btns else []
        chans = norm_channels_from_text(btn_txt + " " + " ".join(imgs))
        if not chans:
            chans = [BLOG]
        m = re.search(r"신청\s*<span>(\d+)\s*<font>/\s*(\d+)명", b)
        applicants = int(m.group(1)) if m else None
        recruit = int(m.group(2)) if m else None
        region_tokens = re.findall(r"<span>([^<]+)</span>", btns.group(1)) if btns else []
        region = " ".join([x.strip() for x in region_tokens if x.strip() in _REGION_WORDS or x.strip() in _DISTRICTS_BUSAN])
        if not region:
            region = region_from_brackets(title)
        big = "visit" if page_kind == "visit" else "delivery"
        url = "https://www.reviewtong.co.kr" + href.group(1)
        out.append((idx, title, prd, big, region, chans, applicants, recruit, url, off))
    return out


def fetch_reviewtong(today):
    base = "https://www.reviewtong.co.kr/campaign"
    urls = [
        ("visit", base + "/visit.php?ptype=list&code=visit&sql_order=end&page=1"),
        ("visit", base + "/visit.php?ptype=list&code=visit&sql_order=end&page=2"),
        ("product", base + "/product.php?ptype=list&code=product&sql_order=end&page=1"),
    ]
    def grab(pair):
        kind, u = pair
        try:
            r = requests.get(u, headers=UA, timeout=7)
            r.encoding = "utf-8"
            return _reviewtong_parse(r.text, kind)
        except Exception:
            return []
    rows = []
    for res in _parallel(grab, urls, workers=4):
        rows.extend(res)
    items = []
    seen = set()
    for (idx, title, prd, big, region, chans, ap, rc, url, off) in rows:
        if idx in seen:
            continue
        seen.add(idx)
        if contains_reporter(title, prd):
            continue
        dl_date = (today + datetime.timedelta(days=off)).isoformat()
        items.append(make_item(
            "reviewtong", idx, title, prd, "", big, region, chans, None, ap, rc,
            _deadline(dl_date), url,
        ))
    return items


# ==========================================================================
# 12. 클라우드리뷰 (cloudreview.co.kr) & 13. 모두의블로그 (modublog.co.kr)
# ==========================================================================

def _aes_cbc_decrypt(key, iv, ct):
    try:
        from Crypto.Cipher import AES
        dec = AES.new(key, AES.MODE_CBC, iv).decrypt(ct)
    except Exception:
        from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
        c = Cipher(algorithms.AES(key), modes.CBC(iv)).decryptor()
        dec = c.update(ct) + c.finalize()
    pad = dec[-1] if dec else 0
    if 1 <= pad <= 16 and all(x == pad for x in dec[-pad:]):
        dec = dec[:-pad]
    return dec


def _cupid_cookie(challenge_text):
    m = re.search(r'var a=toNumbers\("([0-9a-f]+)"\),b=toNumbers\("([0-9a-f]+)"\),c=toNumbers\("([0-9a-f]+)"\)',
                  challenge_text)
    if not m:
        return None
    key, iv, ct = (bytes.fromhex(x) for x in m.groups())
    dec = _aes_cbc_decrypt(key, iv, ct)
    return dec.hex()


def _cupid_session(host, url):
    """Return a Session carrying the solved CUPID cookie and the first good response text."""
    s = requests.Session()
    s.headers.update(UA)
    r = s.get(url, timeout=8)
    cookie = _cupid_cookie(r.text) if len(r.text) < 4000 else None
    if cookie:
        s.cookies.set("CUPID", cookie, domain="." + host)
        r = s.get(url, timeout=8)
    return s, r


def _cr_parse_cards(h, page_kind):
    cards = h.split('<div class="col-span-1 pt-4">')[1:]
    out = []
    for c in cards:
        if "D-Day" in c:
            off = 0
        elif re.search(r">\s*D-1\s*<", c):
            off = 1
        else:
            continue
        lm = re.search(r'href="(/campaign/detail/(\d+))', c)
        if not lm:
            continue
        cid = lm.group(2)
        tm = re.search(r'class="truncate pl-1[^"]*">(.*?)</div>', c, re.S)
        full_title = strip_tags(tm.group(1)) if tm else ""
        toks = re.findall(r"\[([^\]]+)\]", full_title)
        cat = None
        region = ""
        for tok in toks:
            t = tok.strip()
            if t in ("뷰티", "패션", "식품", "생활", "기타", "유아", "반려동물", "건기식", "건강식품", "영양제", "서비스", "여가"):
                if t in ("뷰티", "패션", "식품", "생활", "반려동물"):
                    cat = t
                elif t in ("건기식", "건강식품", "영양제"):
                    cat = "영양제"
                elif t == "유아":
                    cat = "생활"
                continue
            if t not in _REGION_WORDS and (" " in t or any(w in t for w in _REGION_WORDS) or t in _DISTRICTS_BUSAN):
                region = t
        title = re.sub(r"^(\[[^\]]+\]\s*){1,2}", "", full_title).strip()
        if not title:
            title = full_title
        sm = re.search(r'pt-3 tracking-tighter truncate[^"]*"><a[^>]*>(.*?)</a>', c, re.S)
        offer = strip_tags(sm.group(1)) if sm else ""
        rec = re.search(r">(\d+)인 모집<", c)
        app = re.search(r">(\d+)인 참여<", c)
        typ = re.search(r"#(방문형|배송형|리뷰형)", c)
        typ_txt = typ.group(1) if typ else ""
        big = {"방문형": "visit", "배송형": "delivery", "리뷰형": "purchase"}.get(typ_txt, "delivery")
        if page_kind == "blog":
            chans = [BLOG]
        elif page_kind == "instagram":
            chans = [IF]
        elif page_kind == "buy":
            chans = [BLOG]
        else:  # short - decided later via detail
            chans = None
        out.append({"cid": cid, "title": title, "full_title": full_title, "offer": offer,
                    "big": big, "region": region, "chans": chans, "typ_txt": typ_txt,
                    "applicants": int(app.group(1)) if app else None,
                    "recruit": int(rec.group(1)) if rec else None, "cat": cat,
                    "off": off,
                    "url": f"https://www.cloudreview.co.kr/campaign/detail/{cid}"})
    return out


def _cr_short_detail(card):
    chans = [CLIP]
    try:
        s = requests.Session()
        s.headers.update(UA)
        s.cookies.set("CUPID", _CR_CACHE.get("cookie", ""), domain=".cloudreview.co.kr")
        r = s.get(card["url"], timeout=7)
        body = re.sub(r"<style.*?</style>", " ", r.text, flags=re.S)
        body = re.sub(r"<script.*?</script>", " ", body, flags=re.S)
        clip_n = body.count("클립")
        reels_n = body.count("릴스")
        if reels_n > 2 and reels_n >= clip_n:
            chans = [IR]
        elif clip_n > 2:
            chans = [CLIP]
        elif "유튜브" in body and body.count("유튜브") > 2:
            chans = [YT]
    except Exception:
        pass
    return chans


_CR_CACHE = {}


def fetch_cloudreview(today):
    host = "www.cloudreview.co.kr"
    s, first = _cupid_session(host, "https://www.cloudreview.co.kr/campaign/blog")
    cookie = ""
    for c in s.cookies:
        if c.name == "CUPID":
            cookie = c.value
    _CR_CACHE["cookie"] = cookie

    def grab(kind):
        url = f"https://www.cloudreview.co.kr/campaign/{kind}"
        try:
            ss = requests.Session()
            ss.headers.update(UA)
            if cookie:
                ss.cookies.set("CUPID", cookie, domain=".cloudreview.co.kr")
            rr = ss.get(url, timeout=8)
            if "toNumbers" in rr.text[:2000] and len(rr.text) < 4000:
                ck = _cupid_cookie(rr.text)
                if ck:
                    ss.cookies.set("CUPID", ck, domain=".cloudreview.co.kr")
                    rr = ss.get(url, timeout=8)
            return kind, rr.text
        except Exception:
            return kind, ""

    pages = dict(_parallel(grab, ["blog", "instagram", "short", "buy"], workers=4))
    cards = []
    for kind in ("blog", "instagram", "short", "buy"):
        cards.extend(_cr_parse_cards(pages.get(kind, ""), kind))
    shorts = [c for c in cards if c.get("chans") is None]
    if shorts:
        chans_list = _parallel(_cr_short_detail, shorts, workers=8)
        for c, ch in zip(shorts, chans_list):
            c["chans"] = ch
    items = []
    seen = set()
    for c in cards:
        if c["cid"] in seen:
            continue
        seen.add(c["cid"])
        if contains_reporter(c.get("title"), c.get("full_title"), c.get("offer")):
            continue
        cat = c.get("cat") or classify_category(c["title"], c["offer"])
        conds = []
        if c.get("typ_txt"):
            conds.append(f"유형 {c['typ_txt']}")
        dl_date = (today + datetime.timedelta(days=int(c.get("off") or 0))).isoformat()
        items.append(make_item(
            "cloudreview", c["cid"], c["title"], c["offer"], "", c["big"], c["region"],
            c["chans"], cat, c["applicants"], c["recruit"],
            _deadline(dl_date), c["url"], conds,
        ))
    return items


def fetch_modublog(today):
    host = "www.modublog.co.kr"
    url = "https://www.modublog.co.kr/product/?sst=due&sod=asc"
    s, r = _cupid_session(host, url)
    h = r.text
    boxes = h.split('<div class="c_box">')[1:]
    items = []
    for b in boxes:
        dd = re.search(r"<em class='btn_dday'>(.*?)</em>", b)
        if not dd:
            continue
        ddtxt = dd.group(1)
        if "오늘마감" in ddtxt:
            off = 0
        elif "내일마감" in ddtxt:
            off = 1
        else:
            continue
        dl_date = (today + datetime.timedelta(days=off)).isoformat()
        lm = re.search(r'href="https://www\.modublog\.co\.kr/product/(\d+)', b)
        if not lm:
            continue
        cid = lm.group(1)
        tm = re.search(r'<p class="c_title">\s*<a[^>]*>(.*?)</a>', b, re.S)
        title = strip_tags(tm.group(1)) if tm else ""
        sm = re.search(r'<p class="pr_subject_sub">(.*?)</p>', b, re.S)
        offer = strip_tags(sm.group(1)) if sm else ""
        span_texts = [strip_tags(x).strip() for x in re.findall(r'<span class="btn_ca[^"]*"[^>]*>([^<]+)</span>', b)]
        if contains_reporter(title, offer, " ".join(span_texts)):
            continue
        chans = norm_channels_from_text(" ".join(span_texts))
        if not chans:
            chans = [BLOG]
        price = " ".join([t for t in span_texts if t.startswith("P ")])
        m = re.search(r'<span class="recruit">신청\s*<strong>(\d+)</strong><em class="r_slash">/</em>(\d+)</span>', b)
        applicants = int(m.group(1)) if m else None
        recruit = int(m.group(2)) if m else None
        conds = [t for t in span_texts if t.startswith("P ")]
        items.append(make_item(
            "modublog", cid, title, offer, price, "delivery", region_from_brackets(title),
            chans, None, applicants, recruit, _deadline(dl_date),
            f"https://www.modublog.co.kr/product/{cid}", conds,
        ))
    return items


# ==========================================================================
# 14. 리뷰플레이스 (reviewplace.co.kr)
# ==========================================================================

_RP_PURCHASE_TOKENS = ("쿠팡", "스스", "스마트스토어", "자사몰", "당일구매", "부분페이백", "페이백", "구매평")


def _rp_ajax(rp):
    url = ("https://reviewplace.co.kr/theme/rp/_ajax_cmp_list_tpl.php?"
           f"s_sst=late&s_sod=asc&device=pc&rpage={rp}")
    try:
        r = requests.get(url, headers={**UA, "X-Requested-With": "XMLHttpRequest",
                                       "Referer": "https://reviewplace.co.kr/pr/"}, timeout=8)
        r.encoding = "utf-8"
        return r.text
    except Exception:
        return ""


_RP_D1_RE = re.compile(r"<em class='d_ico'>D</em>\s*-\s*1\b")


def fetch_reviewplace(today):
    pages = {}
    rp = 0
    stop = False
    while not stop and rp < 40:
        batch = list(range(rp, rp + 4))
        texts = _parallel(_rp_ajax, batch, workers=4)
        want_seen = False
        for i, t in zip(batch, texts):
            pages[i] = t
            if "오늘마감" in t or _RP_D1_RE.search(t):
                want_seen = True
        if not want_seen:
            stop = True
        rp += 4
    items = []
    seen = set()
    for i in sorted(pages):
        h = pages[i]
        parts = h.split("<div class='item'>")[1:]
        for p in parts:
            end = p.find("</a></div>")
            if end > 0:
                p = p[:end + 9]
            date = re.search(r"<p class='date'>(.*?)</p>", p, re.S)
            if not date:
                continue
            dtx = date.group(1)
            if "오늘마감" in dtx:
                off = 0
            elif _RP_D1_RE.search(dtx):
                off = 1
            else:
                continue
            lm = re.search(r"href='/pr/\?id=(\d+)", p)
            if not lm or lm.group(1) in seen:
                continue
            cid = lm.group(1)
            seen.add(cid)
            tm = re.search(r"<p class='tit'>(.*?)</p>", p, re.S)
            title = strip_tags(tm.group(1)) if tm else ""
            om = re.search(r"<p class='txt'>(.*?)</p>", p, re.S)
            offer = strip_tags(om.group(1)) if om else ""
            nm = re.search(r"<div class='num'><p>신청\s*(\d+)\s*<span>\s*/\s*(\d+)명", p)
            applicants = int(nm.group(1)) if nm else None
            recruit = int(nm.group(2)) if nm else None
            tags = [strip_tags(x).strip() for x in re.findall(r"<div class='txt_tag'[^>]*>(.*?)</div>", p)]
            bm = re.match(r"\[([^\]]{1,40})\]", title)
            toks = [x.strip() for x in re.split(r"/", bm.group(1))] if bm else []
            tok_all = " ".join(toks)
            if contains_reporter(tok_all, title, offer):
                continue
            # channels
            chans = []
            if "릴스" in tok_all:
                chans.append(IR)
            if "인스타" in tok_all and "릴스" not in tok_all:
                chans.append(IF)
            if "클립" in tok_all:
                chans.append(CLIP)
            if "쇼츠" in tok_all or "유튜브" in tok_all:
                chans.append(YT)
            if "블로그" in tok_all:
                chans.append(BLOG)
            if not chans:
                chans = [BLOG]
            # big type heuristic
            if any(t in tok_all for t in _RP_PURCHASE_TOKENS) or any("페이백" in t for t in tags):
                big = "purchase"
            elif (any(t in _REGION_WORDS or t in _DISTRICTS_BUSAN for t in toks)
                  or any("방문" in t for t in toks)):
                big = "visit"
            else:
                big = "delivery"
            if big == "visit":
                region = " ".join([t for t in toks if t in _REGION_WORDS or t in _DISTRICTS_BUSAN or re.fullmatch(r"[가-힣]{2,4}(시|구|군)", t)])
            else:
                region = ""
            conds = [t for t in tags if t]
            dl_date = (today + datetime.timedelta(days=off)).isoformat()
            items.append(make_item(
                "reviewplace", cid, title, offer, "", big, region, chans, None, applicants,
                recruit, _deadline(dl_date),
                f"https://reviewplace.co.kr/pr/?id={cid}", conds,
            ))
    return items


# ==========================================================================
# 15. 체리뷰 (cherivu.co.kr)
# ==========================================================================

def _cherivu_page(p):
    url = ("https://api.cherivu.co.kr/api/campaigns?ongoing=1&take=100"
           f"&sort=application_finished_at&sort_dir=asc&page={p}")
    r = requests.get(url, headers={**UA_JSON, "Referer": "https://cherivu.co.kr/"}, timeout=8)
    return r.json()


def fetch_cherivu(today):
    first = _cherivu_page(1)
    meta = first.get("meta", {}) or {}
    last_page = int_or_none(meta.get("last_page")) or 1
    rows = list(first.get("data", []) or [])
    if last_page > 1:
        for d in _parallel(_cherivu_page, range(2, last_page + 1), workers=5):
            rows.extend(d.get("data", []) or [])
    today_s = today.isoformat()
    want_s = _want_iso(today)
    items = []
    seen = set()
    for o in rows:
        dl_date = str(o.get("application_finished_at") or "")[:10]
        if dl_date not in want_s:
            continue
        cid = str(o.get("id"))
        if cid in seen:
            continue
        seen.add(cid)
        typ = o.get("type") or ""
        if typ == "REPORTER" or o.get("is_reporter") or contains_reporter(o.get("title"), o.get("provide"), o.get("keyword")):
            continue
        big = {"PRODUCT": "delivery", "LOCAL": "visit"}.get(typ, "delivery")
        platform = (o.get("platform") or "").upper()
        chans = {"BLOG": [BLOG], "YOUTUBE": [YT], "INSTAGRAM": [IF], "REELS": [IR],
                 "CLIP": [CLIP]}.get(platform, [])
        if not chans:
            chans = norm_channels_from_text(o.get("format_platform") or "")
        district = o.get("district") or {}
        city = ((district.get("city") or {}).get("title") or "")
        region = city
        if not region:
            region = region_from_brackets(o.get("title") or "")
        conds = []
        if o.get("premium"):
            conds.append("프리미엄")
        if o.get("select_opened_at"):
            conds.append(f"발표 {o.get('select_opened_at')}")
        if o.get("review_finished_at"):
            conds.append(f"리뷰마감 {o.get('review_finished_at')}")
        if o.get("address"):
            conds.append(f"주소 {o.get('address')}")
        if o.get("keyword"):
            conds.append("키워드 " + str(o.get("keyword"))[:120])
        # 체리뷰가 직접 나눠 주는 조건 — 글자수·사진 수·동영상
        for ck in ("count_letter", "count_picture", "video"):
            cv = str(o.get(ck) or "").strip()
            if not cv:
                continue
            if ck == "count_picture" and "사진" not in cv and "이미지" not in cv:
                cv = "사진 " + cv
            conds.append(cv[:120])
        items.append(make_item(
            "cherivu", cid, o.get("title"), o.get("provide"), "", big, region, chans, None,
            int_or_none(o.get("count_apply_application")), int_or_none(o.get("count_application")),
            _deadline(dl_date), f"https://cherivu.co.kr/campaigns/{cid}", conds,
            o.get("keyword") or "",
        ))
    return items


# ==========================================================================
# 16. 가보자체험단 (xn--o39a04kpnjo4k9hgflp.com)
# ==========================================================================

_GJ_BASE = "https://www.xn--o39a04kpnjo4k9hgflp.com"


def _gaboja_page(args):
    ct1, lst = args
    data = {"ct1": ct1, "ct2": "", "channel": "", "sst": "deadline", "stx": "",
            "page": "0", "list": str(lst), "lc": "", "st": "", "sf": "", "empty": "0"}
    try:
        r = requests.post(f"{_GJ_BASE}/main/ajax/_ajax.cmpSubList.php", data=data,
                          headers={**UA, "X-Requested-With": "XMLHttpRequest",
                                   "Referer": f"{_GJ_BASE}/cmp/?ct1={ct1}"}, timeout=9)
        r.encoding = "utf-8"
        return ct1, r.text
    except Exception:
        return ct1, ""


def fetch_gaboja(today):
    reqs = [("11", 300), ("10", 60), ("14", 20)]
    pages = dict(_parallel(_gaboja_page, reqs, workers=3))
    items = []
    seen = set()
    for ct1 in ("11", "10", "14"):
        h = pages.get(ct1, "")
        blocks = h.split('<li class="list_item">')[1:]
        for b in blocks:
            lm = re.search(r'cmp/\?id=(\d+)', b)
            if not lm:
                continue
            cid = lm.group(1)
            if cid in seen:
                continue
            if "오늘마감" in b:
                off = 0
            elif "1일 남음" in strip_tags(b).replace("  ", " "):
                off = 1
            else:
                continue
            seen.add(cid)
            dl_date = (today + datetime.timedelta(days=off)).isoformat()
            tm = re.search(r'<dt>(.*?)</dt>', b, re.S)
            title = strip_tags(tm.group(1)) if tm else ""
            om = re.search(r'<dd>(.*?)</dd>', b, re.S)
            offer = strip_tags(om.group(1)) if om else ""
            chm = re.search(r'<i class="([^"]+) display-b">', b)
            ch_txt = chm.group(1) if chm else ""
            chans = []
            if "blog" in ch_txt:
                chans = [BLOG]
            elif "insta" in ch_txt:
                chans = [IF]
            elif "clip" in ch_txt:
                chans = [CLIP]
            elif "youtube" in ch_txt:
                chans = [YT]
            typem = re.search(r"<span>(방문형|배송형|구매형|방문형기자단|기자단|지역|제품)</span>", b)
            type_txt = typem.group(1) if typem else ""
            if type_txt in ("기자단", "방문형기자단") or contains_reporter(title, offer):
                continue
            if type_txt == "방문형":
                big = "visit"
            elif type_txt == "구매형":
                big = "purchase"
            elif type_txt in ("배송형", "제품"):
                big = "delivery"
            else:
                big = "visit" if ct1 == "11" else "delivery"
            if "릴스" in title:
                chans = [IR] if ("인스타" in title or "릴스" in title) and BLOG not in chans else chans + [IR]
            cm = re.search(r'<div class="current"><span>신청\s*(\d+)\s*</span>\s*/\s*모집\s*(\d+)', b)
            applicants = int(cm.group(1)) if cm else None
            recruit = int(cm.group(2)) if cm else None
            region = region_from_brackets(title)
            items.append(make_item(
                "gaboja", cid, title, offer, "", big, region, chans, None, applicants,
                recruit, _deadline(dl_date), f"{_GJ_BASE}/cmp/?id={cid}",
                [f"유형 {type_txt}"] if type_txt else [],
            ))
    return items


# ==========================================================================
# 17. 스토리앤 (storyn.kr)
# ==========================================================================

def fetch_storyn(today):
    r = _get("https://storyn.kr/review_campaign_list.php?orderby=cp_edatetime%20asc", timeout=8)
    h = r.text
    boxes = re.split(r'<div class="box">', h)[1:]
    items = []
    seen = set()
    for b in boxes:
        dm = re.search(r'<span class="dday">D-Day\s*(\d+)</span>', b)
        if not dm:
            continue
        off = int(dm.group(1)) - 1  # Storyn counts the deadline day as D-Day 1
        if off not in (0, 1):
            continue
        lm = re.search(r'review_campaign\.php\?cp_id=(\d+)', b)
        if not lm:
            continue
        cid = lm.group(1)
        if cid in seen:
            continue
        seen.add(cid)
        nm = re.search(r'<span class="it_name">(.*?)</span>', b, re.S)
        title = strip_tags(nm.group(1)) if nm else ""
        dsm = re.search(r'<span class="it_description">(.*?)</span>', b, re.S)
        offer = strip_tags(dsm.group(1)) if dsm else ""
        snsm = re.search(r'<span class="sns ([^"]+)">([^<]+)</span>', b)
        sns_cls = snsm.group(1) if snsm else ""
        chans = {"blog": [BLOG], "instagram": [IF], "instagram_reels": [IR],
                 "nclip": [CLIP], "clip": [CLIP], "youtube": [YT],
                 "youtube_shorts": [YT], "tiktok": []}.get(sns_cls, [])
        typem = re.search(r"<span>(방문형|배송형|기자단|구매형)</span>", b)
        type_txt = typem.group(1) if typem else ""
        if type_txt == "기자단" or contains_reporter(title, offer):
            continue
        big = "visit" if type_txt == "방문형" else ("purchase" if type_txt == "구매형" else "delivery")
        sm = re.search(r"신청\s*(\d+)\s*/\s*모집<b[^>]*>(\d+)</b>", b)
        applicants = int(sm.group(1)) if sm else None
        recruit = int(sm.group(2)) if sm else None
        pm = re.search(r'<span class="point_box[^"]*">\s*\+?\s*([\d,]+)P', b)
        conds = []
        if pm:
            conds.append(f"포인트 +{pm.group(1)}P")
        if type_txt:
            conds.append(f"유형 {type_txt}")
        items.append(make_item(
            "storyn", cid, title, offer, "", big, region_from_brackets(title), chans, None,
            applicants, recruit, _deadline((today + datetime.timedelta(days=off)).isoformat()),
            f"https://storyn.kr/review_campaign.php?cp_id={cid}", conds,
        ))
    return items


# ==========================================================================
# 18. 오마이블로그 (ohmyblog.co.kr)
# ==========================================================================

def _omb_page(p):
    url = f"https://www.ohmyblog.co.kr/api/web/campaign/active?limit=100&page={p}"
    r = requests.get(url, headers={**UA_JSON, "Referer": "https://www.ohmyblog.co.kr/"}, timeout=8)
    return r.json().get("data", {}) or {}


def fetch_ohmyblog(today):
    first = _omb_page(1)
    total_pages = int_or_none(first.get("totalPages")) or 1
    rows = list(first.get("campaigns", []) or [])
    if total_pages > 1:
        for d in _parallel(_omb_page, range(2, total_pages + 1), workers=5):
            rows.extend(d.get("campaigns", []) or [])
    today_s = today.isoformat()
    want_s = _want_iso(today)
    items = []
    seen = set()
    for o in rows:
        dl_date = str(o.get("app_recruitEndDate") or "")[:10]
        if dl_date not in want_s:
            continue
        cid = str(o.get("app_seq"))
        if cid in seen:
            continue
        seen.add(cid)
        at = o.get("app_type") or ""
        if at in ("C", "D") or contains_reporter(o.get("app_type_text"), o.get("app_title"), o.get("supplyItem")):
            continue
        big = {"A": "visit", "B": "delivery", "E": "visit", "F": "visit"}.get(at, "delivery")
        sns = (o.get("sns_platforms") or "")
        chans = []
        if "NAVER_BLOG_POST" in sns:
            chans.append(BLOG)
        if "INSTAGRAM_REELS" in sns:
            chans.append(IR)
        if "INSTAGRAM" in sns and "INSTAGRAM_REELS" not in sns:
            chans.append(IF)
        if "NAVER_SHORTS" in sns or "YOUTUBE" in sns:
            chans.append(YT)
        if "CLIP" in sns:
            chans.append(CLIP)
        if not chans:
            chans = norm_channels_from_text(o.get("content_type") or "")
        comp = (o.get("com_companyName") or "")
        region = ""
        rm = re.match(r"^\s*[\[\(]([^\])]+)[\]\)]", comp)
        if rm:
            region = rm.group(1)
        if not region:
            region = region_from_brackets(o.get("app_title") or "")
        price = ""
        sm = int_or_none(o.get("supportMoney")) or 0
        if sm:
            price = f"{sm:,}원"
        conds = []
        if o.get("app_type_text"):
            conds.append(f"유형 {o.get('app_type_text')}")
        if sm:
            conds.append(f"지원금 {sm:,}원")
        if o.get("app_visitStartDate") and o.get("app_visitEndDate"):
            conds.append(f"체험기간 {o.get('app_visitStartDate')} ~ {o.get('app_visitEndDate')}")
        if comp:
            conds.append(f"업체 {comp[:60]}")
        items.append(make_item(
            "ohmyblog", cid, o.get("app_title") or comp, o.get("supplyItem") or "", price,
            big, region, chans, None, None, int_or_none(o.get("app_recruitCount")),
            _deadline(dl_date),
            f"https://www.ohmyblog.co.kr/user/productDetail?app_seq={cid}", conds,
        ))
    return items


# ==========================================================================
# registry
# ==========================================================================

SITES = [
    {"id": "reviewnote", "name": "리뷰노트", "fetch": fetch_reviewnote},
    {"id": "popomon", "name": "포포몬", "fetch": fetch_popomon},
    {"id": "chvu", "name": "체험뷰", "fetch": fetch_chvu},
    {"id": "tble", "name": "티블", "fetch": fetch_tble},
    {"id": "99das", "name": "구구다스", "fetch": fetch_99das},
    {"id": "tqueens", "name": "택배의여왕", "fetch": fetch_tqueens},
    {"id": "dinnerqueen", "name": "디너의여왕", "fetch": fetch_dinnerqueen},
    {"id": "ringble", "name": "링블", "fetch": fetch_ringble},
    {"id": "real-review", "name": "리얼리뷰", "fetch": fetch_realreview},
    {"id": "from-blog", "name": "블로그주민센터", "fetch": fetch_fromblog},
    {"id": "reviewtong", "name": "리뷰통", "fetch": fetch_reviewtong},
    {"id": "cloudreview", "name": "클라우드리뷰", "fetch": fetch_cloudreview},
    {"id": "modublog", "name": "모두의블로그", "fetch": fetch_modublog},
    {"id": "reviewplace", "name": "리뷰플레이스", "fetch": fetch_reviewplace},
    {"id": "cherivu", "name": "체리뷰", "fetch": fetch_cherivu},
    {"id": "gaboja", "name": "가보자체험단", "fetch": fetch_gaboja},
    {"id": "storyn", "name": "스토리앤", "fetch": fetch_storyn},
    {"id": "ohmyblog", "name": "오마이블로그", "fetch": fetch_ohmyblog},
]

SITE_IDS = [s["id"] for s in SITES]
SITE_NAMES = {s["id"]: s["name"] for s in SITES}
SITE_ORDER = {s["id"]: i for i, s in enumerate(SITES)}


def _without_reporters(fn):
    def run(today):
        return [it for it in (fn(today) or []) if not is_reporter_item(it)]
    return run


SITE_FUNCS = {s["id"]: _without_reporters(s["fetch"]) for s in SITES}


# ==========================================================================
# 조건 추출 — 글자수 · 사진 수 · 동영상 · GIF  (명시된 것만, 억지로 채우지 않음)
# ==========================================================================

_RE_CHARS = [
    re.compile(r"글자\s*수?(?:는|를|:|은)?\s*(?:최소\s*)?([\d,]+)\s*자(?:\s*(이상|이내))?"),
    re.compile(r"([\d,]+)\s*자\s*(이상|이내)"),
    re.compile(r"공백\s*(?:포함|제외)[^0-9]{0,6}([\d,]+)\s*자"),
]
_RE_PHOTOS = [
    re.compile(r"(?:사진|이미지)\s*(?:은|는|을|를)?\s*(?:최소\s*)?(\d+)\s*(?:[~\-–]\s*\d+\s*)?장(?:\s*(이상|이내))?"),
    re.compile(r"최소\s*(\d+)\s*장(?:\s*(이상|이내))?"),
]
_RE_VIDEO_SEC = re.compile(r"(?:동영상|영상)[^.]{0,30}?(\d+)\s*초\s*이상|(\d+)\s*초\s*이상[^.]{0,15}(?:동영상|영상)")
_RE_VIDEO_CNT = re.compile(r"(?:동영상|영상)[^.]{0,25}?(\d+)\s*개\s*이상")
_RE_VIDEO_MUST = re.compile(r"(?:동영상|영상)[^.]{0,20}?필수")
_RE_GIF = re.compile(r"GIF|움짤", re.I)


def extract_reqs(*texts):
    """본문에서 글자수·사진 수·동영상·GIF 조건을 뽑는다. 없으면 키를 넣지 않는다."""
    t = " ".join([str(x or "") for x in texts])
    t = re.sub(r"\s+", " ", t).strip()
    out = {}
    if not t:
        return out
    for rx in _RE_CHARS:
        m = rx.search(t)
        if m:
            num = m.group(1)
            suf = (m.group(2) or "").strip() if m.lastindex and m.lastindex >= 2 else ""
            out["chars"] = f"{num}자" + (f" {suf}" if suf else "")
            break
    for rx in _RE_PHOTOS:
        m = rx.search(t)
        if m:
            frag = t[m.start():m.end()].strip()
            m2 = re.search(r"(\d+(?:\s*[~\-–]\s*\d+)?)\s*장(?:\s*(이상|이내))?", frag)
            if m2:
                num = re.sub(r"\s+", "", m2.group(1))
                suf = m2.group(2) or ""
                out["photos"] = f"{num}장" + (f" {suf}" if suf else "")
                break
    mv = _RE_VIDEO_SEC.search(t)
    mc = _RE_VIDEO_CNT.search(t)
    if mv:
        sec = mv.group(1) or mv.group(2)
        n = re.search(r"(\d+)\s*개\s*이상", mv.group(0))
        out["video"] = f"{sec}초 이상" + (f" {n.group(1)}개 이상" if n else "")
    elif mc:
        out["video"] = f"{mc.group(1)}개 이상"
    elif _RE_VIDEO_MUST.search(t):
        out["video"] = "필수"
    if _RE_GIF.search(t):
        out["gif"] = True
    return out


# 상세 페이지에서 조건 문구를 뽑을 사이트 — (시작 키워드들, 멈춤 키워드들)
#   None 이면 상세 페이지 전체 글을 본다 (원래 사이트 공지가 섞이지 않는 곳만).
DETAIL_RULES = {
    "tble":        (["캠페인 미션", "미션", "유의사항"], ["이용약관", "고객센터"]),
    "tqueens":     (["리뷰정보", "참여 전 필수 확인사항"], ["URL 등록 오류", "블로그 위젯을 달면"]),
    "dinnerqueen": (["리뷰정보", "참여 전 필수 확인사항"], ["URL 등록 오류", "블로그 위젯을 달면"]),
    "ringble":     (None, None),
    "reviewplace": (["리뷰어 미션", "미션"], ["이용약관", "고객센터"]),
    "99das":       (["캠페인 미션", "미션", "유의사항"], ["이용약관"]),
    "modublog":    (["미션사항"], ["기본 안내사항"]),
    "gaboja":      (["포스팅 참고사항", "캠페인 미션"], ["콘텐츠 2차 활용", "이용약관", "고객센터"]),
    "ohmyblog":    (["미션", "유의사항", "안내사항"], ["이용약관", "고객센터"]),
    "cloudreview": (["촬영 안내", "미션", "유의사항"], ["이용약관", "고객센터"]),
}


def _detail_text(site, html_text):
    hh = re.sub(r"<script.*?</script>|<style.*?</style>", " ", html_text, flags=re.S | re.I)
    t = html.unescape(re.sub(r"<[^>]+>", " ", hh))
    t = re.sub(r"\s+", " ", t).strip()
    starts, stops = DETAIL_RULES.get(site, (None, None))
    if starts:
        pos = -1
        for k in starts:
            i = t.find(k)
            if i >= 0 and (pos < 0 or i < pos):
                pos = i
        if pos < 0:
            return ""
        t = t[pos:pos + 6000]
    if stops:
        for k in stops:
            i = t.find(k, 10)
            if i > 0:
                t = t[:i]
    return t[:6000]


def enrich_details(items):
    """조건 추출용 상세 페이지 글을 병렬로 받아 온다 (같은 사이트 안에서 중복 URL은 한 번만)."""
    targets = [it for it in items if it["site"] in DETAIL_RULES and it.get("url")]
    uniq = {}
    for it in targets:
        uniq.setdefault(it["url"], it["site"])
    ck = _CR_CACHE.get("cookie", "")

    def grab(pair):
        url, site = pair
        try:
            h = {"Referer": "https://www." + site + ".co.kr/"}
            if site == "cloudreview" and ck:
                h["Cookie"] = "CUPID=" + ck
            r = _get(url, timeout=8, headers=h)
            return url, _detail_text(site, r.text)
        except Exception:
            return url, ""

    out = {}
    t0 = time.time()
    for url, txt in _parallel(grab, list(uniq.items()), workers=10):
        out[url] = txt
    sys.stderr.write("[detail] %d pages in %.1fs\n" % (len(uniq), time.time() - t0))
    return out


# ==========================================================================
# 실행 — 수집 → 필터 → 조건 추출 → data/campaigns.json 덮어쓰기
# ==========================================================================

CH_NAMES = {BLOG: "블로그", CLIP: "클립", IF: "인스타 피드", IR: "인스타 릴스", YT: "유튜브"}
# 이번 수집에서 제외된 캠페인 (사유별) — main() 요약 로그에 같이 찍는다
EXCLUDED = []


def _is_visible(it):
    if it.get("big") == "visit":
        return it.get("visit_kind") in ("busan", "stay")
    return True


def _site_fetch_timeout(fn, today, timeout=70):
    box = {}

    def run():
        try:
            box["items"] = fn(today)
        except BaseException as e:  # noqa
            box["err"] = f"{type(e).__name__}: {str(e)[:180]}"
    th = __import__("threading").Thread(target=run, daemon=True)
    th.start()
    th.join(timeout)
    if th.is_alive():
        return False, [], "timeout"
    if "err" in box:
        return False, [], box["err"]
    return True, box.get("items") or [], ""


def collect(today):
    status = []
    raw = []
    for s in SITES:
        t0 = time.time()
        ok, its, msg = False, [], ""
        for attempt in range(3):
            ok, its, msg = _site_fetch_timeout(SITE_FUNCS[s["id"]], today, timeout=75)
            if ok:
                break
            time.sleep(1.2 * (attempt + 1))
        its = [it for it in its if not is_reporter_item(it)]
        n_before = len(its)
        its = [it for it in its if _is_visible(it)]
        raw.extend(its)
        status.append({
            "id": s["id"], "name": s["name"], "ok": bool(ok), "count": len(its),
            "raw": n_before, "message": msg, "ms": int((time.time() - t0) * 1000),
        })
        sys.stderr.write("[site] %-12s %s %3d/%-4d %.1fs %s\n" % (
            s["id"], "OK " if ok else "ERR", len(its), n_before, time.time() - t0, msg))
    return status, raw


def build_items(today, raw):
    want_iso = _want_iso(today)
    seen = {}
    EXCLUDED.clear()
    for it in raw:
        dl = str(it.get("deadline") or "")
        d = dl[:10]
        if d not in want_iso:
            continue
        if is_reporter_item(it):
            continue
        if not _is_visible(it):
            continue
        reason = excluded_reason(it)
        if reason:
            EXCLUDED.append({"key": it.get("key"), "reason": reason,
                             "title": it.get("title") or "", "site": it.get("site") or ""})
            continue
        key = it["key"]
        if key in seen:
            continue
        seen[key] = it
    items = list(seen.values())
    if EXCLUDED:
        by_reason = {}
        for x in EXCLUDED:
            by_reason[x["reason"]] = by_reason.get(x["reason"], 0) + 1
        sys.stderr.write("[exclude] %d items %s\n" % (len(EXCLUDED), by_reason))

    detail_map = enrich_details(items)

    payload = []
    for it in items:
        d = str(it.get("deadline") or "")[:10]
        conds = []
        try:
            conds = json.loads(it.get("conditions") or "[]")
        except Exception:
            conds = []
        conds = [str(c) for c in conds if str(c).strip()]
        dtxt = detail_map.get(it.get("url") or "", "")
        rq = extract_reqs(it.get("title"), it.get("offer"), it.get("keywords"),
                          " ".join(conds), dtxt)
        chans = [c for c in str(it.get("channels") or "").split(",") if c in CH_NAMES]
        out = {
            "key": it["key"],
            "site": it["site"],
            "siteName": SITE_NAMES.get(it["site"], it["site"]),
            "title": it.get("title") or "",
            "offer": it.get("offer") or "",
            "price": it.get("price") or "",
            "big": it.get("big") or "delivery",
            "visitKind": it.get("visit_kind") or "",
            "region": it.get("region") or "",
            "channels": chans,
            "category": it.get("category") or "기타",
            "applicants": it.get("applicants"),
            "recruit": it.get("recruit"),
            "deadline": it.get("deadline") or "",
            "day": _day_tag(d, today),
            "url": it.get("url") or "",
            "conditions": conds,
        }
        if rq:
            out["reqs"] = rq
        payload.append(out)
    payload.sort(key=lambda x: (SITE_ORDER.get(x["site"], 99), x["day"], x["title"]))
    return payload


def main():
    base = os.environ.get("KERO_TODAY")
    today = datetime.date.fromisoformat(base) if base else today_kst()
    t0 = time.time()
    status, raw = collect(today)
    items = build_items(today, raw)
    out = {
        "updated_at": datetime.datetime.now(KST).isoformat(timespec="seconds"),
        "date": today.isoformat(),
        "d1": (today + datetime.timedelta(days=1)).isoformat(),
        "sites": [{"id": s["id"], "name": s["name"], "ok": s["ok"], "count": s["count"],
                   "message": s["message"]} for s in status],
        "items": items,
    }
    out_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                            "data", "campaigns.json")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    tmp_path = out_path + ".tmp"
    with open(tmp_path, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(tmp_path, out_path)

    # 요약 로그
    by_day = {}
    by_big = {}
    by_cat = {}
    req_n = 0
    for it in items:
        by_day[it["day"]] = by_day.get(it["day"], 0) + 1
        by_big[it["big"]] = by_big.get(it["big"], 0) + 1
        by_cat[it["category"]] = by_cat.get(it["category"], 0) + 1
        if it.get("reqs"):
            req_n += 1
    sys.stderr.write("[done] %d items · day=%s · big=%s · cat=%s · reqs=%d (%.1fs) · %s (%.1fKB)\n" % (
        len(items), by_day, by_big, by_cat, req_n, time.time() - t0,
        out_path, os.path.getsize(out_path) / 1024.0))
    print(json.dumps({"total": len(items), "by_day": by_day, "by_big": by_big,
                      "by_cat": by_cat, "reqs": req_n, "excluded": len(EXCLUDED)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
