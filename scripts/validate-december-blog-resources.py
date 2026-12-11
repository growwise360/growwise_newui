"""Check PDF extraction/layout inventory and independently verify numerical examples."""
import json
from pathlib import Path
from PIL import Image, ImageDraw
from pypdf import PdfReader
import pypdfium2 as pdfium
import sympy as s

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs/editorial/evidence/december-implementation'


def mathematical_checks():
    x, a, b = s.symbols('x a b', real=True)
    checks = {
        'IM1 equation': s.solve(3 * (2*x - 1) - 15, x) == [3],
        'IM1 systems': s.solve([s.Symbol('y')-2*x-1, s.Symbol('y')+x-10], [x, s.Symbol('y')]) == {x: 3, s.Symbol('y'): 7},
        'ticket counts': 6*8 + 6*5 == 78 and 6+6 == 12,
        'IM1 data': s.Rational(2+4+4+6+9, 5) == 5,
        'quadratic factors': s.expand((x-2)*(x-3)) == x*x-5*x+6,
        'quadratic roots': s.solve(x*x-18, x) == [-3*s.sqrt(2), 3*s.sqrt(2)],
        'vertex-model identity': s.expand(-(x-3)**2+9) == -x*x+6*x,
        'radical simplification': s.sqrt(50) == 5*s.sqrt(2),
        'exponent simplification': s.cancel((a**3*b**2)**2/(a*a*b)) == a**4*b**3,
        'right triangle': s.sqrt(6**2+8**2) == 10,
        'arc length': s.Rational(90,360)*2*s.pi*4 == 2*s.pi,
        'without replacement': s.Rational(3,5)*s.Rational(2,4) == s.Rational(3,10),
        'Algebra 2 input': s.expand((x-1)**2-4) == x*x-2*x-3,
        'Algebra 2 factors': s.expand((x+3)*(x-2)) == x*x+x-6,
        'sum of squares': s.solve(x*x+9,x) == [],
        'graph zeros': s.solve((x+2)**2-1,x) == [-3,-1],
        'rational hole': s.cancel((x*x-1)/(x-1)) == x+1,
        'inverse composition': s.simplify(3*((x+4)/3)-4) == x,
        'exponential solution': 3**4 == 81,
        'AP rational': s.cancel((x*x-4)/(x-2)) == x+2,
        'AP growth': s.Rational(120)*s.Rational(5,4)**2 == s.Rational(375,2),
        'AP doubling time': abs(float(s.log(2)/s.log(s.Rational(5,4)))-3.106) < .001,
        'AP whole period': 120*s.Rational(5,4)**3 < 240 <= 120*s.Rational(5,4)**4,
        'AP trig maximum': 5+3*s.sin(s.pi*3/6) == 8,
        'AP polar conversion': 2*s.cos(s.pi/3) == 1 and 2*s.sin(s.pi/3) == s.sqrt(3),
        'SAT illustrative mean': s.Rational(12+18+24,3) == 18,
        'Desmos intersection': 2*3+1 == -3+10 == 7,
        'Desmos expression': 20/4 == 5,
    }
    assert all(checks.values()), [k for k,v in checks.items() if not v]
    return {name: bool(passed) for name, passed in checks.items()}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('pdf-contact-*.png'):
        old.unlink()
    images, inventory = [], []
    for file in sorted((ROOT/'public/downloads/blogs-dec').glob('*.pdf')):
        reader = PdfReader(file)
        document = pdfium.PdfDocument(str(file))
        for i, page in enumerate(reader.pages):
            text = page.extract_text() or ''
            assert text.strip() and f'Page {i+1}' in text, (file.name,i)
            rendered = document[i].render(scale=0.65).to_pil().convert('RGB')
            label = f'{file.stem[:54]} / {i+1}'
            images.append((label,rendered))
        inventory.append({'file':file.name,'pages':len(reader.pages),'extractable':True})
        # Detailed pages for visual inspection in addition to every-page contact sheets.
        if file.name in ['integrated-math-2-practice-test-pdf.pdf','integrated-math-2-practice-test-pdf-answer-key.pdf','high-school-reading-comprehension-practice.pdf','ap-precalculus-units-frq-practice.pdf']:
            document[0].render(scale=1.4).to_pil().save(OUT/(file.stem+'-page-1.png'))
        document.close()
    per_sheet=12
    for start in range(0,len(images),per_sheet):
        subset=images[start:start+per_sheet]
        canvas=Image.new('RGB',(1260,4*450),'#CBD5E1');draw=ImageDraw.Draw(canvas)
        for j,(label,im) in enumerate(subset):
            x=(j%3)*420;y=(j//3)*450
            im.thumbnail((405,414))
            canvas.paste(im,(x+7,y+25));draw.text((x+7,y+7),label,fill='black')
        canvas.save(OUT/f'pdf-contact-{start//per_sheet+1}.png')
    checks=mathematical_checks()
    result={'pdfs':len(inventory),'pages':len(images),'extractable':True,'math_checks':checks,'visual_review':'Contact sheets and selected full-size pages generated for inspection; generation alone is not visual approval.'}
    (OUT/'resource-validation.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({'pdfs':len(inventory),'pages':len(images),'math_checks_passed':len(checks),'contact_sheets':(len(images)+per_sheet-1)//per_sheet}))


if __name__=='__main__':main()
