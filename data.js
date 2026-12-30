// Subject structure. Page numbers are PDF page numbers of your own study guide copy.
// To add a subject: add an entry here, add content/<id>.js, and pack its PDF with tools/pack.html.
window.CONTENT = {};
const S = (title, vi, page, end, weight, sections) => ({ title, vi, page, end, weight, sections });
// sections: "English title@page" separated by "|"
const P = s => s.split('|').map(x => { const [t, p] = x.split('@'); return { t, p: +p }; });

window.SUBJECTS = {
  aaa: { code: 'AAA', name: 'Advanced Audit and Assurance', vi: 'Kiểm toán và đảm bảo nâng cao',
    extra: [['Glossary', 401], ['Audit case study', 407], ['Suggested answers', 447]],
    modules: [
      S('The Auditing and Assurance Framework', 'Khuôn khổ kiểm toán và đảm bảo', 15, 84, 20, P('Assurance environment@18|Assurance engagement framework@25|Types of assurance engagements@57|Application of standards@62|Changing environment@71|Review@80')),
      S('Planning the Audit of Historical Financial Information', 'Lập kế hoạch kiểm toán thông tin tài chính quá khứ', 85, 190, 20, P('Objectives of an audit@88|Terms of engagements@104|Audit planning procedures@106|Understanding the entity and its environment@123|Internal controls@130|Risk assessments for specific matters@142|Risk assessment procedures@156|Responding to assessed risks@181|Review@187')),
      S('Performing the Audit of Historical Financial Information', 'Thực hiện kiểm toán', 191, 248, 20, P('Key principles@193|Tests of controls@196|Substantive audit procedures@208|Evidence in an e-commerce environment@226|Advanced evidence-gathering issues@229|Group audits and using others\' work@232|Audit documentation@238|Evaluation of audit evidence@243|Review@246')),
      S('Conclusions and Reporting Responsibilities', 'Kết luận và trách nhiệm báo cáo', 249, 314, 20, P('Completing the fieldwork@252|Final review@267|Preparing the audit report@277|Communication and reporting responsibilities@303|Review@311')),
      S('Other Assurance Engagements', 'Các dịch vụ đảm bảo khác', 315, 400, 20, P('Audits of specialised areas@318|Review engagements@322|Other assurance engagements (1)@326|Other assurance engagements (2)@341|Other assurance engagements (3)@359|Non-assurance services@392|Review@396'))
    ] },
  eg: { code: 'EG', name: 'Ethics and Governance', vi: 'Đạo đức và quản trị công ty',
    extra: [['Glossary', 401], ['Suggested answers', 407]],
    modules: [
      S('Accounting and Society', 'Kế toán và xã hội', 17, 62, 15, P('A: Accountants as members of a profession@19|B: Interaction with society@44|Review@60')),
      S('Ethics', 'Đạo đức nghề nghiệp', 63, 136, 20, P('A: Professional ethics@64|B: Ethical theories@73|C: APES 110 Code of Ethics@83|D: Ethical decision making@122|Review@134')),
      S('Governance Concepts', 'Các khái niệm quản trị công ty', 137, 232, 25, P('A: Corporations@139|B: Corporate governance@161|C: International perspectives@182|D: Codes and guidance@194|E: Non-corporates and governance@212|Review@222')),
      S('Governance in Practice', 'Quản trị công ty trong thực tế', 233, 324, 25, P('A: Governance success factors@234|B: Operational obligations and oversight@266|C: Protecting financial markets and value@296|Review@319')),
      S('Corporate Accountability', 'Trách nhiệm giải trình của doanh nghiệp', 325, 400, 15, P('A: Financial reporting and its limitations@329|B: The changing reporting landscape@334|C: Theories linked to CSR@348|D: The emergence of CSR@354|E: Governance and CSR reporting@367|F: Climate change reporting@388|Review@395'))
    ] },
  fr: { code: 'FR', name: 'Financial Reporting', vi: 'Báo cáo tài chính',
    extra: [['Case study: Techworks Ltd', 433], ['Glossary', 477], ['Suggested answers', 483]],
    modules: [
      S('The Role and Importance of Financial Reporting', 'Vai trò và tầm quan trọng của BCTC', 19, 76, 10, P('Role and importance@20|The Conceptual Framework@30|Qualitative characteristics@34|Elements of financial statements@39|Measurement of elements@45|Measurement principles in IFRS@56|Review@74')),
      S('Presentation of Financial Statements', 'Trình bày báo cáo tài chính', 77, 134, 14, P('A: Presentation of financial statements@80|B: Profit or loss and OCI@101|C: Changes in equity@110|D: Financial position@113|E: IAS 7 Cash flows@119|Case study: Webprod Ltd@128')),
      S('Revenue; Provisions, Contingent Liabilities and Assets', 'Doanh thu; dự phòng, nợ và tài sản tiềm tàng', 135, 176, 10, P('A: Revenue from contracts with customers@137|B: Provisions@161|C: Contingent liabilities and assets@170')),
      S('Income Taxes', 'Thuế thu nhập (IAS 12)', 177, 236, 18, P('A: Income tax fundamentals@179|B: Deferred tax assets and liabilities@198|C: Assets at revalued amounts@212|D: Presentation and disclosure@219|E: Comprehensive example@228')),
      S('Business Combinations and Group Accounting', 'Hợp nhất kinh doanh và kế toán tập đoàn', 237, 322, 24, P('A: Business combinations@242|B: Consolidated financial statements@261|C: Investments in associates@300|D: Joint arrangements@317|Case studies@320')),
      S('Financial Instruments', 'Công cụ tài chính', 323, 392, 14, P('A: What are financial instruments?@325|B: Recognition and derecognition@335|C: Classification@345|D: Measurement@354|E: Hedge accounting@366|F: Disclosure@380')),
      S('Impairment of Assets', 'Suy giảm giá trị tài sản', 393, 432, 10, P('A: Overview@395|B: Individual assets@402|C: Cash-generating units@417|D: IAS 36 disclosure@429'))
    ] },
  sma: { code: 'SMA', name: 'Strategic Management Accounting', vi: 'Kế toán quản trị chiến lược',
    extra: [['Suggested answers', 397], ['Case study', 469]],
    modules: [
      S('Introduction to Strategic Management Accounting', 'Nhập môn kế toán quản trị chiến lược', 13, 56, 10, P('A: Value@15|B: The strategic management process@18|C: Role of management accountants@23|D: Key challenges@27|E: Analytical techniques@43')),
      S('Information for Decision-Making', 'Thông tin cho việc ra quyết định', 57, 110, 15, P('A: Information for stakeholder decisions@59|B: Information systems and performance@67|C: Influencing stakeholder decisions@83|D: Upgrading or replacing systems@95')),
      S('Planning, Budgeting and Forecasting', 'Lập kế hoạch, ngân sách và dự báo', 111, 156, 22, P('A: Plans, budgets and forecasts@112|B: Master budgets@120|C: Variance analysis and control@129|D: Behavioural aspects@144|E: Alternative approaches@149')),
      S('Project Management', 'Quản lý dự án', 157, 230, 13, P('A: Project management defined@158|B: Roles@166|C: Project selection@174|D: Project planning@196|E: Implementation and control@205|F: Completion and review@215')),
      S('Performance Management', 'Quản lý thành quả hoạt động', 231, 310, 23, P('A: The role of performance management@232|B: Strategy and management control@254|C: Measures and targets@281')),
      S('Tools for Creating and Managing Value', 'Công cụ tạo và quản trị giá trị', 311, 396, 17, P('A: The value chain@313|B: Strategic product costing@315|C: Strategic revenue management@335|D: Strategic cost management@340|E: Profit management, upstream@364|F: Profit management, downstream@382'))
    ] }
};
