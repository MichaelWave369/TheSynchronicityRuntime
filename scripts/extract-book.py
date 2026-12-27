"""Deterministically extract the locked v1.0 manuscript in document order."""
from pathlib import Path
from docx import Document
from docx.oxml.ns import qn
from docx.table import Table
from docx.text.paragraph import Paragraph
import json, re
ROOT=Path(__file__).resolve().parent.parent
doc=Document(ROOT/'release/The_Synchronicity_Runtime_v1_0_Source.docx')
toc=[]
for p in doc.paragraphs:
    if p.style.name in ('TOC Section','TOC Entry'):
        label, _, page=p.text.partition('\t')
        toc.append({'title':label,'page':int(page) if page.isdigit() else None,'group':p.style.name=='TOC Section'})
sections=[]
def new(ident,title,group,page=None,kind='chapter'):
    section={'id':ident,'title':title,'group':group,'page':page,'kind':kind,'blocks':[]}
    sections.append(section)
    return section
def para(p,kind=None):
    runs=[]
    for run in p.runs:
        if not run.text: continue
        r={'text':run.text}
        if run.bold: r['bold']=True
        if run.italic: r['italic']=True
        if run.underline: r['underline']=True
        runs.append(r)
    assert ''.join(r['text'] for r in runs)==p.text, p.text
    return {'kind':kind or ('heading' if p.style.name in ('Heading 2','Part Subtitle','Subtitle') else 'paragraph'),'runs':runs}
current=new('copyright','Title & copyright','Front Matter',1,'front')
group='Front Matter'
ti=1 # front matter label
part=0
in_toc=False
for el in doc.element.body:
    if el.tag==qn('w:p'):
        p=Paragraph(el,doc); t=p.text; style=p.style.name
        if not t.strip(): continue
        if style=='Heading 1' and t=='Table of Contents':
            in_toc=True; continue
        if style in ('TOC Entry','TOC Section'): continue
        if style=='Part Title':
            part+=1; group=t
            entry=toc[ti]; ti+=1
            assert entry['title'].startswith(t+' —'), (t,entry)
            current=new(f'part-{part}',entry['title'],group,entry['page'],'part')
            current['blocks'].append(para(p,'part-title')); continue
        if style=='Heading 1':
            in_toc=False
            if t=='Conclusion':
                assert toc[ti]['title']=='Closing Matter'; ti+=1; group='Closing Matter'
            entry=toc[ti]; ti+=1
            assert entry['title'].startswith(t), (t,entry)
            m=re.fullmatch(r'Chapter (\d+)',t)
            ident='chapter-'+m.group(1) if m else re.sub(r'[^a-z0-9]+','-',t.lower()).strip('-')
            current=new(ident,entry['title'],group,entry['page'])
            current['blocks'].append(para(p,'title')); continue
        if in_toc: raise ValueError(f'unexpected contents block: {t}')
        current['blocks'].append(para(p))
    elif el.tag==qn('w:tbl'):
        table=Table(el,doc)
        assert len(table.rows)==1 and len(table.columns)==1
        current['blocks'].append({'kind':'callout','paragraphs':[para(p)['runs'] for p in table.cell(0,0).paragraphs if p.text.strip()]})
assert ti==len(toc), (ti,len(toc))
assert len([s for s in sections if s['id'].startswith('chapter-')])==26
assert len([s for s in sections if s['kind']=='part'])==5
assert sum(b['kind']=='callout' for s in sections for b in s['blocks'])==26
original=[p.text for el in doc.element.body for p in ([Paragraph(el,doc)] if el.tag==qn('w:p') else [p for row in Table(el,doc).rows for cell in row.cells for p in cell.paragraphs] if el.tag==qn('w:tbl') else []) if p.text.strip() and p.style.name not in ('TOC Section','TOC Entry') and p.text!='Table of Contents']
extracted=[''.join(r['text'] for r in rs) for s in sections for b in s['blocks'] for rs in (b['paragraphs'] if b['kind']=='callout' else [b['runs']])]
assert original==extracted, 'Manuscript text/order changed'
data={'title':doc.core_properties.title,'author':doc.core_properties.author,'version':'1.0','toc':toc,'sections':sections}
(ROOT/'src/book.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
print(f'Extracted {len(sections)} sections, {len(extracted)} nonempty manuscript paragraphs; exact text/order PASS.')
