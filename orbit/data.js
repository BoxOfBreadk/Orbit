// Curated U.S. examples. Confirm dates and rules with the provider before each cycle.
const catalog = [
  {
    id:"coke", type:1, title:"Coca-Cola Scholars Program", org:"Coca-Cola Scholars Foundation",
    level:"High school seniors", topics:["Leadership","Community service"], fact:["money","$20,000"], time:"Aug 3 to Sep 30",
    url:"https://www.coca-colascholarsfoundation.org/apply/",
    about:"The 2027 application is closed. The foundation lists August 3 to September 30 as its annual window. This scholarship recognizes leadership and service. Think of a school or neighborhood project you helped lead and what changed because of it.",
    fit:"For seniors at eligible U.S. schools with at least a B average or 3.0 GPA who plan to pursue a degree. Check the foundation’s citizenship or residency and family employment rules.",
    tasks:["Check the application cycle and eligibility rules.","List service activities, roles and hours.","Add one measurable result for each major project.","Review and submit on the foundation’s site."], prep:"owl"
  },
  {
    id:"nasa", type:2, title:"NASA OSTEM Internships", org:"NASA",
    level:"Seniors & college", topics:["Technology","Science"], fact:["clock","10 weeks"], time:"Summer 2027", deadline:"2027-03-01", cutoff:"11:59 pm Eastern",
    url:"https://www.nasa.gov/learning-resources/internship-programs/",
    about:"Join a NASA team for a summer project. Look for a project that uses a skill you already have, such as coding, data analysis or communication.",
    fit:"U.S. citizens who will be 18 by the session start date with a GPA of at least 3.0. Graduating high school seniors can apply for the summer after graduation. Check NASA’s enrollment and recent graduate rules.",
    tasks:["Check age, citizenship, GPA and summer availability.","Choose a project and list two skills it requires.","Describe a class or personal project that shows those skills.","Complete the application in NASA’s portal."], prep:"harvard"
  },
  {
    id:"harvard", type:3, title:"CS50’s Intro to Computer Science", org:"Harvard University",
    level:"All levels", topics:["Technology"], fact:["monitor-play","Free course"], time:"Self-paced",
    url:"https://cs50.harvard.edu/x/",
    about:"Learn how computers solve problems through Scratch, C, Python, SQL and web development. The course builds toward a project you can show in an internship application.",
    fit:"Open online. You can start without prior programming experience. The course materials are free. Optional verified credentials may cost extra.",
    tasks:["Watch Week 0 and open Scratch.","Finish the first problem set.","Set a weekly study time.","Build a final project and write a short description."]
  },
  {
    id:"carson",type:1,title:"Carson Scholarship",org:"Carson Scholars Fund",
    level:"Grades 4 to 11",topics:["Community service","Leadership"],fact:["money","$1,000"],time:"School nomination",deadline:"2027-01-13",cutoff:"11:59 pm Eastern",
    url:"https://carsonscholars.org/for-students/",
    about:"A teacher or school official has to nominate you first. Ask your counselor about your school’s selection process and its earlier internal deadline. The listed date is for nominated students.",
    fit:"Grades 4 through 11 at eligible U.S. schools. You need at least a 3.75 GPA this school year, active community service and no previous Carson Scholarship.",
    tasks:["Ask your counselor about school nominations.","If nominated, check your grade’s essay prompts.","Request references and gather your report card.","Submit your essay and confirm that recommendations arrived."],prep:"owl"
  },
  {
    id:"met",type:2,title:"The Met Summer Internship",org:"The Metropolitan Museum of Art",
    level:"Grades 10 & 11",topics:["History","Arts & writing","Career skills"],fact:["map-pin","New York"],time:"Check next cycle",
    url:"https://www.metmuseum.org/opportunities/internships/summer-internships-for-high-school-students",
    about:"Work with museum professionals in areas like design, education or imaging. The posted summer 2026 cycle has ended. Check The Met for the next schedule.",
    fit:"Primarily grades 10 and 11. Students must live and attend school in NY, NJ or CT. Review equivalency rules, parent or guardian consent, employment paperwork, attendance and prior participation restrictions.",
    tasks:["Check the next cycle’s dates and local requirements.","Ask a parent or guardian for consent.","List two museum departments you’d like to explore.","Follow the museum’s application instructions."],prep:"owl"
  },
  {
    id:"space",type:3,title:"NASA STEM Activities",org:"NASA",
    level:"Grades 9 to 12",topics:["Science","Technology"],fact:["books","Free activities"],time:"Anytime",
    url:"https://www.nasa.gov/learning-resources/for-students-grades-9-12/",
    about:"Explore NASA missions through activities, videos and e-books for high school students. Use a mission question as the starting point for a science project.",
    fit:"Designed for grades 9 to 12. Check individual activity pages for materials and any event registration details.",
    tasks:["Pick a mission or topic.","Choose one activity and check what you need.","Record what you learned and a follow-up question."]
  },
  {
    id:"si", type:2, title:"Smithsonian Internships", org:"Smithsonian Institution",
    level:"Varies by program", topics:["Arts & writing","Science","History"], fact:["buildings","Museums & labs"], time:"Dates vary",
    url:"https://internships.si.edu/",
    about:"Explore placements in museum education, conservation, research and collections. Start with a field that interests you and compare two museums or research centers.",
    fit:"School level, age, location, funding and deadlines depend on the individual position. Check the listing for each museum or office.",
    tasks:["Open Internship Opportunities and choose a host unit.","Verify the dates, location and funding.","Tailor a résumé to the role.","Apply through the listed host."], prep:"owl"
  },
  {
    id:"awards", type:1, title:"Portfolio Scholarships", org:"Scholastic Art & Writing Awards",
    level:"High school seniors", topics:["Arts & writing"], fact:["money","Up to $12,500"], time:"Regional deadlines",
    url:"https://www.artandwriting.org/scholarships/",
    about:"Submit a portfolio of six works in art or writing. Choose pieces that work together to tell a story about your interests and growth.",
    fit:"For high school seniors. Confirm regional participation rules, deadlines, submission fees and fee waivers on the Awards site.",
    tasks:["Find your region’s calendar.","Select six original works.","Review the portfolio statement and file requirements.","Submit your portfolio on the Awards site."], prep:"mit"
  },
  {
    id:"owl", type:3, title:"Résumé & CV Writing Guide", org:"Purdue University Online Writing Lab",
    level:"All levels", topics:["Career skills","Arts & writing"], fact:["book-open","Free guide"], time:"Anytime",
    url:"https://owl.purdue.edu/owl/job_search_writing/resumes_and_vitas/index.html",
    about:"Use the Purdue OWL guides to turn school activities, volunteering and projects into specific résumé entries. A good first bullet tells what you did and who benefited.",
    fit:"Open online. Especially useful for a first job, internship or service scholarship.",
    tasks:["Choose a résumé format.","Draft one bullet about a project or activity.","Check spelling and export a PDF."]
  },
  {
    id:"cooke", type:1, title:"Cooke College Scholarship", org:"Jack Kent Cooke Foundation",
    level:"High school seniors", topics:["Leadership","Financial aid"], fact:["money","Up to $55,000/yr"], time:"Check next cycle",
    url:"https://www.jkcf.org/our-scholarships/college-scholarship-program/",
    about:"This award helps high-achieving students with financial need pay for a four-year degree. The amount depends on college costs and other financial aid.",
    fit:"High school seniors planning to pursue a bachelor’s degree in the U.S. Check current GPA, graduation year and income requirements with the foundation.",
    tasks:["Read the foundation’s eligibility guidelines.","Check which school records are needed.","Give recommenders time to respond.","Review the current application and submit."],prep:"college"
  },
  {
    id:"nih", type:2, title:"Summer Internship Program", org:"National Institutes of Health",
    level:"Seniors & college", topics:["Science","Health"], fact:["flask","Research"], time:"Summer 2027", deadline:"2027-01-26", cutoff:"noon Eastern",
    url:"https://www.training.nih.gov/research-training/pb/sip/",
    about:"Work with a biomedical research team at an NIH campus. Read a few lab descriptions and identify a research question that interests you.",
    fit:"U.S. citizens or permanent residents meeting enrollment rules who will be 18 by September 30, 2027. Some graduating seniors must live within 40 miles of a campus. Check age, enrollment and location rules carefully.",
    tasks:["Complete the NIH eligibility screener.","Gather coursework and a résumé.","Request references, due February 2, 2027 at noon Eastern.","Prepare a personal statement and submit the application."],prep:"owl"
  },
  {
    id:"mit",type:3,title:"MIT OpenCourseWare",org:"Massachusetts Institute of Technology",
    level:"All levels", topics:["Science","Technology","Arts & writing","History"],fact:["monitor-play","Free courses"],time:"Self-paced",
    url:"https://ocw.mit.edu/",
    about:"Explore MIT course materials in subjects from engineering to creative writing. Many courses include assignments or lecture notes you can use to practice on your own.",
    fit:"Free online materials without enrollment or credit. Check prerequisites in the syllabus before you pick a course.",
    tasks:["Search for a topic you want to explore.","Read the syllabus and pick a unit.","Complete one assignment and save your work."]
  },
  {
    id:"gates",type:1,title:"The Gates Scholarship",org:"The Gates Scholarship",
    level:"High school seniors", topics:["Financial aid","Leadership"],fact:["money","Unmet costs"],time:"Check next cycle",
    url:"https://www.thegatesscholarship.org/scholarship/",
    about:"A last-dollar scholarship that helps cover eligible college costs remaining after other financial aid and the calculated student contribution.",
    fit:"Pell-eligible U.S. citizens or permanent residents in their senior year with at least a 3.3 weighted GPA on a 4.0 scale. Check the full-time college enrollment requirements.",
    tasks:["Review Pell and enrollment requirements.","Gather school records and leadership examples.","Check the next application window.","Review and submit through the official portal."],prep:"college"
  },
  {
    id:"loc",type:2,title:"Library of Congress Internships",org:"Library of Congress",
    level:"Varies by program",topics:["History","Arts & writing","Technology"],fact:["books","Collections"],time:"Dates vary",
    url:"https://www.loc.gov/internships-and-fellowships/",
    about:"Explore the library’s internships and fellowships. Look for opportunities related to digital collections, preservation or public history.",
    fit:"Each program has its own education, citizenship, age, work location and application rules. Select a listing to see which ones apply.",
    tasks:["Choose an internship from the directory.","Confirm eligibility and the deadline.","Draft a paragraph about a collection that interests you.","Submit using the program’s instructions."],prep:"owl"
  },
  {
    id:"college",type:3,title:"Pay for College",org:"College Board BigFuture",
    level:"All levels",topics:["Financial aid"],fact:["book-open","Free guide"],time:"Anytime",
    url:"https://bigfuture.collegeboard.org/pay-for-college",
    about:"Learn how scholarships, grants and financial aid affect the price of college. Compare net costs before deciding where to apply.",
    fit:"Designed for students and families exploring U.S. college funding. Some tools may require a College Board account.",
    tasks:["Choose two colleges to compare.","Estimate your net cost at each school.","Identify one funding gap and search for a scholarship."]
  }
];
