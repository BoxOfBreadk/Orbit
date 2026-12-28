"""Run after setting up the retrieval models."""
from rag import conflicts

for text,kind,excluded in [
    ('The following students are not eligible for STEM Majors scholarships: Students attending a community college; High school seniors.',1,True),
    ('Graduating high school senior or enrolled undergraduate student',1,False),
    ('This internship is open to current undergraduate seniors who will have graduated',2,True),
    ('This is for programmers, not beginners.',3,True),
    ('No prior experience required',3,False),
]:
    assert conflicts(text,kind,'High school senior','python for beginners')==excluded, text
print('Eligibility checks passed')
