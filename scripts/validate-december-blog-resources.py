"""Check PDF extraction/layout inventory and independently verify numerical examples."""
import json
import re
import copy
import os
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw
from pypdf import PdfReader
import pypdfium2 as pdfium
import sympy as s

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get('BLOG_AUDIT_OUTPUT', str(Path(tempfile.gettempdir()) / 'growwise-blog-audit')))


def mathematical_checks(resources=None):
    """Verify reported results from the real resource answers against their prompts.

    These readers cover the original exercise formats. A changed format must get
    an appropriate reader rather than silently passing a detached arithmetic check.
    """
    if resources is None:
        resources = json.loads((ROOT / 'content/blogs-dec/resources.json').read_text())
    x = s.Symbol('x', real=True)
    checks = {}

    def question(slug, number):
        q = resources[slug]['questions'][number - 1]
        return q['prompt'], q['answer']

    def capture(pattern, value):
        match = re.search(pattern, value, re.I)
        assert match, f'Exercise format changed; review checker {pattern!r}: {value}'
        return match.groups()

    def number(pattern, value):
        return s.Rational(capture(pattern, value)[0].rstrip('.'))

    im1 = 'integrated-math-1-practice-test-pdf'
    im2 = 'integrated-math-2-practice-test-pdf'
    algebra = 'algebra-2-help'
    precalc = 'precalculus-readiness-test'
    ap = 'ap-precalculus-units-frq-practice'

    prompt, answer = question(im1, 1)
    a, b, c, d = map(int, capture(r'Solve (\d+)\((\d+)x - (\d+)\) = (\d+)', prompt))
    value = number(r'x = (-?\d+)', answer)
    checks['IM1 equation reported solution'] = a * (b * value - c) == d

    prompt, answer = question(im1, 2)
    a, b, c = map(int, capture(r'Solve (\d+)x \+ (\d+) <= (\d+)', prompt))
    bound = number(r'x <= (-?\d+)', answer)
    checks['IM1 inequality reported boundary'] = a > 0 and bound == s.Rational(c-b, a)

    prompt, answer = question(im1, 3)
    shift, denominator, right = map(int, capture(r'\(x - (\d+)\)/(\d+) = (\d+)', prompt))
    checks['IM1 fractional equation'] = (number(r'x = (-?\d+)', answer)-shift)/denominator == right

    prompt, answer = question(im1, 4)
    slope, intercept, at = map(int, capture(r'f\(x\) = (-?\d+)x \+ (\d+), find f\((\d+)\)', prompt))
    checks['IM1 function output'] = number(r'= (-?\d+)\.', answer) == slope*at+intercept

    prompt, answer = question(im1, 5)
    points = [tuple(map(int, pair)) for pair in re.findall(r'\((-?\d+),(-?\d+)\)', prompt)]
    slope, intercept = map(int, capture(r'Thus y = (-?\d+)x \+ (-?\d+)', answer))
    checks['IM1 reported line fits both points'] = len(points) == 2 and all(slope*px+intercept == py for px, py in points)

    prompt, answer = question(im1, 6)
    a, b, c, d = map(int, capture(r'costs (\d+) \+ (\d+)t dollars and Plan B costs (\d+) \+ (\d+)t', prompt))
    time = number(r'Then t = (\d+)', answer)
    checks['IM1 plan intersection'] = time >= 0 and a+b*time == c+d*time

    for slug, n, pattern in [(im1, 7, r'point \((-?\d+),(-?\d+)\)'), ('can-you-use-desmos-on-sat', 1, r'intersection is \((-?\d+),(-?\d+)\)')]:
        prompt, answer = question(slug, n)
        px, py = map(int, capture(pattern, answer))
        equations = re.findall(r'y = (-?\d*)x ([+-]) (\d+)', prompt)
        def evaluate(coeff, sign, constant):
            slope = -1 if coeff == '-' else int(coeff or 1)
            return slope*px + int(constant)*(1 if sign == '+' else -1)
        checks[slug+' reported system point'] = len(equations) == 2 and all(evaluate(*parts) == py for parts in equations)

    prompt, answer = question(im1, 8)
    assert prompt.startswith('Twelve tickets are sold:')
    adult_price, child_price, total = map(int, re.findall(r'\$(\d+)', prompt))
    adults, children = map(int, capture(r'Thus a = (\d+) and c = (\d+)', answer))
    checks['IM1 ticket solution'] = adults+children == 12 and adults*adult_price+children*child_price == total

    prompt, answer = question(im1, 10)
    first, second = map(int, capture(r'angles (\d+) degrees and (\d+) degrees', prompt))
    checks['IM1 third angle'] = number(r'= (\d+) degrees', answer)+first+second == 180

    prompt, answer = question(im1, 11)
    data = [int(value) for value in capture(r'data ([\d,]+)', prompt)[0].split(',') if value]
    checks['IM1 mean'] = number(r'mean is (\d+)', answer) == s.Rational(sum(data), len(data))
    checks['IM1 median'] = number(r'median is (\d+)', answer) == sorted(data)[len(data)//2]

    for slug, n in [(im2, 1), (algebra, 4)]:
        prompt, answer = question(slug, n)
        sign, coeff, constant_sign, constant = capture(r'x\^2 ([+-]) (\d*)x ([+-]) (\d+)', prompt)
        b = int(coeff or 1)*(1 if sign == '+' else -1)
        c = int(constant)*(1 if constant_sign == '+' else -1)
        sa, a, sb, b2 = capture(r'\(x ([+-]) (\d+)\)\(x ([+-]) (\d+)\)', answer)
        a, b2 = int(a)*(1 if sa == '+' else -1), int(b2)*(1 if sb == '+' else -1)
        checks[slug+' stated factorization'] = s.expand((x+a)*(x+b2)) == x*x+b*x+c

    prompt, answer = question(im2, 2)
    target = number(r'x\^2 = (\d+)', prompt)
    coeff, radicand = map(int, capture(r'\+/-([\d]+)sqrt\((\d+)\)', answer))
    checks['IM2 both reported square roots'] = coeff > 0 and (coeff*s.sqrt(radicand))**2 == target and len(s.solve(x*x-target,x)) == 2

    prompt, answer = question(im2, 3)
    center, offset = map(int, capture(r'\(x - (\d+)\)\^2 - (\d+)', prompt))
    vx, vy = map(int, capture(r'vertex is \((-?\d+),(-?\d+)\)', answer))
    checks['IM2 vertex'] = (vx,vy) == (center,-offset)

    prompt, answer = question(im2, 4)
    coeff = number(r'h\(t\) = -t\^2 \+ (\d+)t', prompt)
    maximum, at = map(int, capture(r'maximum is (\d+) at t = (\d+)', answer))
    checks['IM2 model maximum'] = coeff-2*at == 0 and -at*at+coeff*at == maximum

    prompt, answer = question(im2, 5)
    value = number(r'Simplify sqrt\((\d+)\)', prompt)
    coefficient, radicand = map(int, capture(r'sqrt\(\d+\) = (\d+)sqrt\((\d+)\)', answer))
    checks['IM2 stated radical'] = s.sqrt(value) == coefficient*s.sqrt(radicand)

    prompt, answer = question(im2, 6)
    a, b, power, divisor = map(int, capture(r'\(a\^(\d+) b\^(\d+)\)\^(\d+) / \(a\^(\d+) b\)', prompt))
    reported = tuple(map(int, re.findall(r'a\^(\d+) b\^(\d+)', answer)[-1]))
    checks['IM2 stated exponents'] = reported == (a*power-divisor,b*power-1)

    prompt, answer = question(im2, 8)
    first, second = map(int, capture(r'legs (\d+) and (\d+)', prompt))
    hypotenuse = number(r'length c = (\d+)', answer)
    checks['IM2 hypotenuse'] = hypotenuse > 0 and hypotenuse*hypotenuse == first*first+second*second

    prompt, answer = question(im2, 9)
    opposite, adjacent = map(int, capture(r'opposite leg is (\d+) and adjacent leg is (\d+)', prompt))
    numerator, denominator = map(int, capture(r'= (\d+)/(\d+)', answer))
    checks['IM2 tangent'] = s.Rational(numerator,denominator) == s.Rational(opposite,adjacent)

    prompt, answer = question(im2, 10)
    radius, degrees = map(int, capture(r'radius (\d+).*?(\d+)-degree arc', prompt))
    coefficient = number(r'length is (\d+)pi', answer)
    checks['IM2 arc length'] = coefficient*s.pi == s.Rational(degrees,180)*s.pi*radius

    prompt, answer = question(im2, 12)
    red, blue = map(int, capture(r'has (\d+) red and (\d+) blue', prompt))
    numerator, denominator = map(int, re.findall(r'(\d+)/(\d+)', answer)[-1])
    checks['IM2 conditional probability'] = s.Rational(numerator,denominator) == s.Rational(red,red+blue)*s.Rational(red-1,red+blue-1)

    prompt, answer = question(algebra, 6)
    constant = number(r'x\^2 \+ (\d+)', prompt)
    checks['Algebra 2 real zeros claim'] = 'no real zeros' in answer and s.solve(x*x+constant,x) == []

    prompt, answer = question(precalc, 2)
    a, b = map(int, capture(r'f\(x\) = (\d+)x \+ (\d+)', prompt))
    at = number(r'f\(g\((\d+)\)\)', prompt)
    checks['Precalculus composition'] = number(r'then f\(\d+\) = (\d+)', answer) == a*at*at+b

    prompt, answer = question(precalc, 4)
    constant, denominator_zero = map(int, capture(r'\(x\^2 - (\d+)\)/\(x - (\d+)\)', prompt))
    hx, hy = map(int, capture(r'missing \((-?\d+),(-?\d+)\)', answer))
    checks['Precalculus missing point'] = hx == denominator_zero and s.limit((x*x-constant)/(x-denominator_zero),x,denominator_zero) == hy

    prompt, answer = question(precalc, 9)
    base, target = map(int, capture(r'(\d+)\^x = (\d+)', prompt))
    checks['Precalculus exponential solution'] = base**number(r'x = (\d+)', answer) == target

    prompt, answer = question(precalc, 10)
    base, target = map(int, capture(r'log base (\d+) of (\d+)', prompt))
    checks['Precalculus logarithm'] = base**number(r'value is (\d+)', answer) == target

    prompt, answer = question(precalc, 12)
    opposite, hypotenuse = map(int, capture(r'opposite side.*? is (\d+) and the hypotenuse is (\d+)', prompt))
    sn, sd, cn, cd = map(int, capture(r'sine = (\d+)/(\d+) and cosine = (\d+)/(\d+)', answer))
    checks['Precalculus sine and cosine'] = s.Rational(sn,sd) == s.Rational(opposite,hypotenuse) and s.Rational(cn,cd) == s.sqrt(hypotenuse*hypotenuse-opposite*opposite)/hypotenuse

    prompt, answer = question(ap, 2)
    initial, growth = capture(r'A\(t\) = (\d+)\(([\d.]+)\)\^t', prompt)
    initial, growth = s.Rational(initial),s.Rational(growth)
    at = number(r'Find A\((\d+)\)', prompt)
    target = s.Rational(re.findall(r'A\(t\) = (\d+)', prompt)[-1])
    checks['AP reported model value'] = number(r'A\(2\) = ([\d.]+)', answer) == initial*growth**at
    reported_time = number(r'approximately ([\d.]+)', answer)
    checks['AP reported doubling approximation'] = abs(float(s.log(target/initial)/s.log(growth)-reported_time)) < .001
    period = number(r'first whole number is (\d+)', answer)
    checks['AP reported whole period'] = initial*growth**(period-1) < target <= initial*growth**period

    prompt, answer = question(ap, 3)
    midline, amplitude, divisor = map(int, capture(r'h\(t\) = (\d+) \+ (\d+) sin\(pi t/(\d+)\)', prompt))
    checks['AP stated amplitude'] = number(r'Amplitude (\d+)', answer) == amplitude and number(r'midline h = (\d+)', answer) == midline
    checks['AP stated period'] = number(r'Period = [^.]+? = (\d+)', answer) == 2*divisor
    maximum, first = map(int, capture(r'Maximum (\d+), first at t = (\d+)', answer))
    checks['AP stated first maximum'] = maximum == midline+amplitude and s.pi*first/divisor == s.pi/2
    radius, denominator = map(int, capture(r'\(r,theta\) = \((\d+),pi/(\d+)\)', prompt))
    px, radicand = map(int, capture(r'point is \((-?\d+),sqrt\((\d+)\)\)', answer))
    checks['AP stated polar conversion'] = radius*s.cos(s.pi/denominator) == px and radius*s.sin(s.pi/denominator) == s.sqrt(radicand)

    prompt, answer = question('can-you-use-desmos-on-sat', 2)
    coefficient, inside, total, requested = map(int, capture(r'(\d+)\(x \+ (\d+)\) = (\d+), find x \+ (\d+)', prompt))
    reported = number(r'x \+ \d+ = (\d+)', answer)
    checks['SAT requested expression'] = reported == s.Rational(total,coefficient)-inside+requested

    assert all(checks.values()), [name for name,passed in checks.items() if not passed]
    return {name: bool(passed) for name,passed in checks.items()}


def validator_mutation_checks():
    resources = json.loads((ROOT / 'content/blogs-dec/resources.json').read_text())
    mutations = [
        ('integrated-math-1-practice-test-pdf', 0, 'x = 3', 'x = 8'),
        ('integrated-math-2-practice-test-pdf', 3, 'maximum is 9', 'maximum is 99'),
        ('ap-precalculus-units-frq-practice', 1, 'A(2) = 187.5', 'A(2) = 999'),
        ('ap-precalculus-units-frq-practice', 2, '(1,sqrt(3))', '(2,sqrt(3))'),
    ]
    for slug, index, before, after in mutations:
        changed = copy.deepcopy(resources)
        answer = changed[slug]['questions'][index]['answer']
        assert before in answer, 'Update the validator regression case for the changed exercise.'
        changed[slug]['questions'][index]['answer'] = answer.replace(before, after, 1)
        try:
            mathematical_checks(changed)
        except AssertionError:
            continue
        raise AssertionError(f'Incorrect worked answer was accepted: {slug}, question {index+1}')
    return len(mutations)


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
    mutation_checks=validator_mutation_checks()
    result={'pdfs':len(inventory),'pages':len(images),'extractable':True,'math_checks':checks,'incorrect_answer_mutations_rejected':mutation_checks,'visual_review':'Contact sheets and selected full-size pages generated for inspection; generation alone is not visual approval.'}
    (OUT/'resource-validation.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({'pdfs':len(inventory),'pages':len(images),'math_checks_passed':len(checks),'incorrect_answer_mutations_rejected':mutation_checks,'contact_sheets':(len(images)+per_sheet-1)//per_sheet}))


if __name__=='__main__':main()
