"""페이지에 쓰인 글자만 담은 본문(Pretendard)·제목(Black Han Sans)·로고(Shrikhand) 서브셋을 만든다.

사용: python scripts/subset-font.py  (fonttools, brotli 필요)
문구를 바꾸면 다시 실행해 src/fonts/*.woff2 를 갱신한다.
페이지에 없는 글자(손님이 입력한 이름 등)는 src/styles/GlobalStyle.js의 두 번째 폰트(Pretendard 다이내믹 서브셋)가 맡는다.
"""
import pathlib, subprocess, sys, tempfile, urllib.request

root = pathlib.Path(__file__).resolve().parent.parent
sources = [root / 'index.html', *sorted(f for f in (root / 'src').rglob('*.js*') if '.test.' not in f.name)]
chars = set(chr(c) for c in range(0x20, 0x7F))  # 영문·숫자·기본 기호
for f in sources:
    chars |= {ch for ch in f.read_text(encoding='utf-8') if ord(ch) > 0x7E}
chars -= {'\n', '\r', '\t'}
text = ''.join(sorted(chars))

fonts = root / 'src/fonts'


def subset(src, out, only=None):
    glyphs = only or text
    subprocess.run([sys.executable, '-m', 'fontTools.subset', str(src), f'--text={glyphs}',
                    '--flavor=woff2', '--layout-features=*', f'--output-file={out}'], check=True)
    hangul = sum(1 for ch in set(glyphs) if '가' <= ch <= '힣')
    print(f'{len(set(glyphs))}자 (한글 {hangul}자) → {out.relative_to(root)} {out.stat().st_size // 1024}KB')


subset(root / 'node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2', fonts / 'pretendard-page.woff2')

# 제목용 폰트. 원본은 저장소에 두지 않고 받아서 서브셋만 남긴다. 로고(Shrikhand)는 영문만 쓴다
GOOGLE = 'https://github.com/google/fonts/raw/main/ofl'
with tempfile.TemporaryDirectory() as tmp:
    for path, out, only in [
        ('blackhansans/BlackHanSans-Regular.ttf', 'blackhan-page.woff2', None),
        ('shrikhand/Shrikhand-Regular.ttf', 'shrikhand-logo.woff2', 'Cliff Booth'),
    ]:
        ttf = pathlib.Path(tmp) / 'font.ttf'
        urllib.request.urlretrieve(f'{GOOGLE}/{path}', ttf)
        subset(ttf, fonts / out, only)
