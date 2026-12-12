"""Rebuild December article bundles, original cover images, and printable resources.

Source: content/blogs-dec/*.md, resources.json, src/data/december-blog-manifest.json.
Run with Python packages reportlab, pillow, pypdf, and pypdfium2 installed.
The website itself needs no new runtime dependency.
"""
import html
import json
import os
import tempfile
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether, Table, TableStyle

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'content/blogs-dec'
MANIFEST = ROOT / 'src/data/december-blog-manifest.json'
OUT = ROOT / 'public/downloads/blogs-dec'
IMAGES = ROOT / 'public/images/blogs'
NAVY = colors.HexColor('#1F396D')
ORANGE = colors.HexColor('#C44B0A')


def ascii_text(value):
    return value.translate(str.maketrans({'\u2019': "'", '\u2018': "'", '\u201c': '"', '\u201d': '"', '\u2013': '-', '\u2014': '-', '\u00a0': ' ', '\u2264': '<=', '\u2265': '>=', '\u00b2': '^2', '\u03c0': 'pi'}))


def para(value, style):
    return Paragraph(html.escape(ascii_text(value)).replace('\n', '<br/>'), style)


def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor('#CBD5E1'))
    canvas.line(48, 42, 564, 42)
    canvas.setFont('Helvetica', 8)
    canvas.setFillColor(NAVY)
    canvas.drawString(48, 29, 'GrowWise School | Free learning resource | December 2026')
    canvas.drawRightString(564, 29, f'Page {doc.page}')
    canvas.restoreState()


def make_pdf(post, resource, answer_key=False):
    suffix = '-answer-key' if answer_key else ''
    target = OUT / (post['slug'] + suffix + '.pdf')
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(name='GWTitle', fontName='Helvetica-Bold', fontSize=20, leading=25, textColor=NAVY, spaceAfter=14))
    styles.add(ParagraphStyle(name='GWHeading', fontName='Helvetica-Bold', fontSize=12.5, leading=17, textColor=NAVY, spaceBefore=13, spaceAfter=8, keepWithNext=True))
    styles.add(ParagraphStyle(name='GWBody', fontName='Helvetica', fontSize=10, leading=15, spaceAfter=8))
    styles.add(ParagraphStyle(name='GWSmall', fontName='Helvetica', fontSize=8.5, leading=12, textColor=colors.HexColor('#475569'), spaceAfter=9))
    styles.add(ParagraphStyle(name='GWQuestion', fontName='Helvetica-Bold', fontSize=10, leading=15, spaceAfter=7))
    styles.add(ParagraphStyle(name='GWQuestionHeading', fontName='Helvetica-Bold', fontSize=12, leading=16, textColor=NAVY, spaceBefore=9, spaceAfter=6, keepWithNext=True))
    styles.add(ParagraphStyle(name='GWChecklist', fontName='Helvetica', fontSize=9.5, leading=13, spaceAfter=6))
    styles.add(ParagraphStyle(name='GWPassage', fontName='Helvetica', fontSize=9.5, leading=13, spaceAfter=6))
    title = resource['title'] + (' - worked answers' if answer_key else '')
    story = [para('GROWWISE SCHOOL', styles['GWSmall']), para(title, styles['GWTitle']), para(resource['instructions'], styles['GWBody'])]
    if answer_key:
        story.append(para('Model explanations. Open responses may have other defensible answers that satisfy the stated evidence and reasoning criteria.', styles['GWSmall']))
    else:
        story.append(para('Name: __________________________    Date: __________________', styles['GWBody']))
    story.append(para('Companion article: growwiseschool.org/growwise-blogs/' + post['slug'], styles['GWSmall']))
    if resource.get('passage') and not answer_key:
        story.append(para('Original passage', styles['GWHeading']))
        for paragraph in resource['passage'].split('\n\n'):
            story.append(para(paragraph, styles['GWPassage']))
        if len(resource['passage'].split()) > 250:
            story.append(PageBreak())
    questions = resource.get('questions', [])
    if questions:
        story.append(para('Questions and explanations' if answer_key else 'Independent practice', styles['GWHeading']))
        for i, question in enumerate(questions, 1):
            block = [para(f"{i}. {question['skill']}", styles['GWQuestionHeading']), para(question['prompt'], styles['GWQuestion'])]
            if answer_key:
                block.append(para(question['answer'], styles['GWBody']))
            else:
                # Leave writing space rather than compressing a worksheet into a solution sheet.
                line_count = 6 if post['id'] == 17 or (post['id'] == 3 and i == len(questions)) else 3
                ruled = Table([[''] for _ in range(line_count)], colWidths=[500], rowHeights=14)
                ruled.setStyle(TableStyle([('LINEBELOW', (0, 0), (-1, -1), .35, colors.HexColor('#CBD5E1'))]))
                block.extend([ruled, Spacer(1, 7)])
            story.append(KeepTogether(block))
    if not answer_key:
        if questions:
            story.append(Spacer(1, 12))
        for section in resource['sections']:
            block = [para(section['title'], styles['GWHeading'])]
            for item in section['items']:
                block.extend([para('[ ] ' + item, styles['GWChecklist']), Spacer(1, 4)])
            story.append(KeepTogether(block))
    doc = SimpleDocTemplate(str(target), pagesize=letter, rightMargin=48, leftMargin=48, topMargin=45, bottomMargin=56, title=title, author='GrowWise Education Team')
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    reader = PdfReader(target)
    assert reader.pages and all((p.extract_text() or '').strip() for p in reader.pages), target
    return {'file': str(target.relative_to(ROOT)), 'pages': len(reader.pages), 'bytes': target.stat().st_size}


def font(size, bold=False):
    candidates = [
        '/System/Library/Fonts/Supplemental/Arial Bold.ttf' if bold else '/System/Library/Fonts/Supplemental/Arial.ttf',
        '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    ]
    for name in candidates:
        if Path(name).exists():
            return ImageFont.truetype(name, size)
    return ImageFont.load_default(size=size)


def cover(post):
    canvas = Image.new('RGB', (1200, 630), '#F6F8FB')
    d = ImageDraw.Draw(canvas)
    d.rectangle((0, 0, 1200, 18), fill='#C44B0A')
    d.text((62, 55), 'GrowWise', font=font(36, True), fill='#1F396D')
    group = {'english': 'HIGH-SCHOOL ENGLISH', 'math': 'HIGH-SCHOOL MATH', 'tests': 'TEST PREPARATION GUIDES'}[post['group']]
    d.text((62, 120), group, font=font(18, True), fill='#A83E05')
    words = post['headline'].split()
    lines, current = [], ''
    for word in words:
        candidate = (current + ' ' + word).strip()
        if d.textlength(candidate, font=font(46, True)) > 760 and current:
            lines.append(current)
            current = word
        else:
            current = candidate
    if current:
        lines.append(current)
    assert len(lines) <= 6, post['headline']
    for i, line in enumerate(lines):
        d.text((62, 187 + i * 57), line, font=font(46, True), fill='#172D53')
    d.line((62, 550, 780, 550), fill='#CBD5E1', width=2)
    d.text((62, 574), 'EXAMPLES  /  PRACTICE  /  NEXT STEPS', font=font(18, True), fill='#475569')
    d.rounded_rectangle((890, 180, 1138, 490), radius=22, fill='white', outline='#CBD5E1', width=2)
    if post['group'] == 'math':
        d.line((920, 410, 1110, 410), fill='#64748B', width=2)
        d.line((1015, 240, 1015, 460), fill='#64748B', width=2)
        points=[(1015 + int(x*35), 410 - int((x*x-1)*24)) for x in [i/30 for i in range(-65, 66)]]
        d.line(points, fill='#C44B0A', width=5)
        d.text((940, 205), 'y = x² - 1', font=font(20), fill='#1F396D')
    else:
        labels = ['CLAIM', 'EVIDENCE', 'EXPLAIN'] if post['group'] == 'english' else ['PRACTICE', 'REVIEW', 'PLAN']
        for i, label in enumerate(labels):
            y = 225 + i*80
            d.rounded_rectangle((915, y, 947, y+32), radius=6, fill='#FFF1E8', outline='#C44B0A', width=2)
            d.text((959, y+4), label, font=font(17, True), fill='#1F396D')
            d.line((959, y+35, 1108, y+35), fill='#CBD5E1', width=3)
    target = IMAGES / ('december-' + post['slug'] + '.png')
    canvas.save(target, optimize=True)
    post['image'] = '/images/blogs/' + target.name
    post['imageAlt'] = 'GrowWise study-guide cover: ' + post['headline']


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    IMAGES.mkdir(parents=True, exist_ok=True)
    posts = json.loads(MANIFEST.read_text())
    resources = json.loads((SOURCE / 'resources.json').read_text())
    body = {}
    pdfs = []
    for post in posts:
        slug = post['slug']
        body[slug] = (SOURCE / (slug + '.md')).read_text()
        cover(post)
        pdfs.append(make_pdf(post, resources[slug]))
        if resources[slug]['questions']:
            pdfs.append(make_pdf(post, resources[slug], True))
    MANIFEST.write_text(json.dumps(posts, ensure_ascii=False, indent=2) + '\n')
    (ROOT / 'src/data/december-blog-bodies.json').write_text(json.dumps(body, ensure_ascii=False, indent=2) + '\n')
    evidence = Path(os.environ.get('BLOG_AUDIT_OUTPUT', str(Path(tempfile.gettempdir()) / 'growwise-blog-audit')))
    evidence.mkdir(parents=True, exist_ok=True)
    (evidence / 'pdf-inventory.json').write_text(json.dumps(pdfs, indent=2) + '\n')
    print(json.dumps({'articles': len(posts), 'pdfs': len(pdfs), 'pages': sum(p['pages'] for p in pdfs), 'images': len(posts)}))


if __name__ == '__main__':
    main()
