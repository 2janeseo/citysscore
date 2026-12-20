City Score — 도시의 악보

구성
  index.html          페이지 구조 (그래프용 SVG 그라디언트·필터 정의 포함)
  css/style.css       스타일
  js/main.js          악보 데이터, 오디오(WebAudio), 화면 동작
  assets/ensemble.svg 전체 합주 원본 그래픽 (Figma 459:38557에서 추출)

실행
  전체 합주 화면은 assets/ensemble.svg를 fetch로 불러오므로
  파일을 더블클릭하지 말고 로컬 서버로 여세요.
    예) 이 폴더에서  python3 -m http.server 8000  →  http://localhost:8000
  글꼴(Archivo, Gothic A1, Geist Mono)은 Google Fonts에서 불러옵니다.
