"""페이지에 쓰인 글자만 담은 Pretendard 서브셋을 만든다.

사용: python scripts/subset-font.py  (fonttools, brotli 필요)
문구를 바꾸면 다시 실행해 src/fonts/pretendard-page.woff2 를 갱신한다.
페이지에 없는 글자(손님이 입력한 이름 등)는 styles.css의 두 번째 폰트(Pretendard 다이내믹 서브셋)가 맡는다.
"""
import pathlib, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
sources = [root / 'index.html', *sorted((root / 'src').rglob('*.js*'))]
chars = set(chr(c) for c in range(0x20, 0x7F))  # 영문·숫자·기본 기호
for f in sources:
    chars |= {ch for ch in f.read_text(encoding='utf-8') if ord(ch) > 0x7E}
chars -= {'\n', '\r', '\t'}
text = ''.join(sorted(chars))

src = root / 'node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2'
out = root / 'src/fonts/pretendard-page.woff2'
subprocess.run([sys.executable, '-m', 'fontTools.subset', str(src), f'--text={text}',
                '--flavor=woff2', '--layout-features=*', f'--output-file={out}'], check=True)
hangul = sum(1 for ch in chars if '가' <= ch <= '힣')
print(f'{len(chars)}자 (한글 {hangul}자) → {out.relative_to(root)} {out.stat().st_size // 1024}KB')
