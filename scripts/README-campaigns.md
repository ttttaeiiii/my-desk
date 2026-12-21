# 체험단 자동 수집

- 매일 00:00 KST에 `scripts/update_campaigns.py` 가 18곳에서 오늘(D-0)·내일(D-1) 마감 체험단을 긁어
  `data/campaigns.json` 을 덮어씁니다. (지난 마감 건은 자동으로 사라짐)
- 실행: `python scripts/update_campaigns.py`  (필요 패키지: `pip install requests cryptography`)
- GitHub Actions 로 매일 돌리려면: `scripts/update-campaigns.workflow.yml` 내용을 저장소의
  `.github/workflows/update-campaigns.yml` 로 옮겨 두면 끝. (매일 00:00 KST · 수동 실행 버튼 포함)
- PC 6곳(서울오빠·강남맛집·놀러와·포블로그·미블·네이버 브랜드커넥트)은 `data/campaigns_extra.json` 으로 따로 올립니다.
