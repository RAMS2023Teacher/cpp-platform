// ---------------------------------------------------------------- pre-unit and post-unit check (the SLG diagnostic)
// Each grade has one set of questions (course/diagnostic.yaml). Students answer the same questions before the unit
// and after it; the teacher opens each one for a class. Answers are kept on the student's record, outside lesson
// progress (partners never share them):
//   rec.diag[grade] = { pre: { answers: { question id: choice index, or -1 for "I don't know yet" }, at }, post: {...} }
// The class remembers which check is open: cfg.classes[cid].diag_open = 'pre' | 'post' | ''.

var DIAG_WHICH_ = { pre: 'Pre-unit check', post: 'Post-unit check' };

function diagOf_(grade) { return (DATA.diagnostic || {})[String(grade)] || null; }
function diagRight_(D, answers) {
  return D.questions.filter(function (q) { return answers && answers[q.id] === q.answer; }).length;
}
function diagClass_(rec, cfg) {
  var ids = studentClassIds_(rec, cfg);
  return ids.length ? cfg.classes[ids[ids.length - 1]] : null;
}

/** What a student sees about their own two checks: scores, by topic, and (after the post check) each answer. */
function diagMine_(D, mine) {
  var pre = mine.pre, post = mine.post, out = { total: D.questions.length, pre: null, post: null, topics: [], review: null };
  if (pre) out.pre = { score: diagRight_(D, pre.answers), at: pre.at };
  if (post) out.post = { score: diagRight_(D, post.answers), at: post.at };
  var topics = {}, order = [];
  D.questions.forEach(function (q) {
    var t = topics[q.topic];
    if (!t) { t = topics[q.topic] = { topic: q.topic, n: 0, pre: 0, post: 0 }; order.push(q.topic); }
    t.n++;
    if (pre && pre.answers[q.id] === q.answer) t.pre++;
    if (post && post.answers[q.id] === q.answer) t.post++;
  });
  out.topics = order.map(function (k) { return topics[k]; });
  if (post) {                                    // answers are only shown once both checks are over
    out.review = D.questions.map(function (q) {
      var a = post.answers[q.id];
      return { question: q.question, code: q.code || '', topic: q.topic, yours: a >= 0 ? q.choices[a] : "I don't know yet", correct: q.choices[q.answer], right: a === q.answer, why: q.why };
    });
  }
  return out;
}

/** Student: the state of the check, and the questions when one is open and not yet taken. */
function diagGet() {
  var ctx = student_(), c = diagClass_(ctx.rec, ctx.cfg);
  if (!c) throw new Error('Join your class first.');
  var grade = gradeOfClass_(c), D = diagOf_(grade);
  if (!D) return { none: true };
  var mine = ((ctx.rec.diag || {})[String(grade)]) || {}, open = c.diag_open || '';
  var out = { title: D.title, open: open, open_name: DIAG_WHICH_[open] || '', taken: { pre: !!mine.pre, post: !!mine.post }, results: diagMine_(D, mine), questions: null };
  if (open && !mine[open]) {
    out.questions = D.questions.map(function (q) { return { id: q.id, question: q.question, code: q.code || '', choices: q.choices }; });   // no answers
  }
  return out;
}

/** Student: turn in the open check. answers: { question id: choice index, or -1 for "I don't know yet" }. One try each. */
function diagSubmit(which, answers) {
  var ctx = student_(), c = diagClass_(ctx.rec, ctx.cfg);
  if (!c) throw new Error('Join your class first.');
  var grade = gradeOfClass_(c), D = diagOf_(grade);
  if (!D || !DIAG_WHICH_[which]) throw new Error('No such check.');
  if ((c.diag_open || '') !== which) throw new Error('Your teacher has not opened the ' + DIAG_WHICH_[which].toLowerCase() + ' yet.');
  ctx.rec.diag = ctx.rec.diag || {};
  var mine = ctx.rec.diag[String(grade)] = ctx.rec.diag[String(grade)] || {};
  if (mine[which]) throw new Error('You have already turned this in.');
  var clean = {}, missing = 0;
  D.questions.forEach(function (q) {
    var a = answers ? answers[q.id] : undefined;
    if (typeof a !== 'number' || a !== Math.floor(a) || a < -1 || a >= q.choices.length) missing++;
    else clean[q.id] = a;
  });
  if (missing) throw new Error('Answer every question first (' + missing + ' left). "I don\'t know yet" is a fine answer.');
  mine[which] = { answers: clean, at: now_() };
  var rewards = syncRewards_(ctx.rec, ctx.cfg);
  saveStudent_(ctx.rec);
  return { results: diagMine_(D, mine), taken: { pre: !!mine.pre, post: !!mine.post }, rewards: rewards };
}

/** Teacher: open the pre-unit or post-unit check for a class, or close it (which = ''). */
function diagOpen(cid, which) {
  var cfg = teacher_(), c = cfg.classes[cid];
  if (!c) throw new Error('No such class.');
  c.diag_open = DIAG_WHICH_[which] ? which : '';
  saveConfig_(cfg);
  return { open: c.diag_open };
}

/** Teacher: let one student take a check again (clears their answers for it). */
function diagClear(cid, email, which) {
  var cfg = teacher_(), c = cfg.classes[cid];
  if (!c || !DIAG_WHICH_[which]) throw new Error('No such class or check.');
  email = String(email || '').toLowerCase();
  if (!classStudents_(cfg, summary_(), cid).some(function (s) { return s.email === email; })) throw new Error('That student is not in this class.');
  var rec = loadStudent_(email);
  if (rec && rec.diag && rec.diag[String(gradeOfClass_(c))]) {
    delete rec.diag[String(gradeOfClass_(c))][which];
    saveStudent_(rec);
  }
  return diagReport(cid);
}

/** Teacher: the growth report for a class. Scores per student, per standard and per question, before and after. */
function diagReport(cid) {
  var cfg = teacher_(), c = cfg.classes[cid];
  if (!c) throw new Error('No such class.');
  var grade = gradeOfClass_(c), D = diagOf_(grade), sum = summary_(true), students = classStudents_(cfg, sum, cid);
  var base = { cls: { id: cid, name: c.name }, grade: grade, grade_name: DATA.grades[String(grade)], open: c.diag_open || '' };
  if (!D) { base.none = true; return base; }
  var pct = function (n, d) { return d ? Math.round(100 * n / d) : null; };
  var rows = students.map(function (s) {
    var mine = (((sum.students[s.email] || {}).diag || {})[String(grade)]) || {};
    return { email: s.email, name: s.name, pre: mine.pre ? diagRight_(D, mine.pre.answers) : null, post: mine.post ? diagRight_(D, mine.post.answers) : null,
             a_pre: mine.pre ? mine.pre.answers : null, a_post: mine.post ? mine.post.answers : null };
  });
  var takers = { pre: rows.filter(function (r) { return r.a_pre; }), post: rows.filter(function (r) { return r.a_post; }) };
  var tally = function (q, which) {
    var list = takers[which], right = 0, unsure = 0, picks = {};
    list.forEach(function (r) {
      var a = r['a_' + which][q.id];
      if (a === q.answer) right++;
      else if (a === -1 || a === undefined) unsure++;
      else picks[a] = (picks[a] || 0) + 1;
    });
    var top = Object.keys(picks).sort(function (x, y) { return picks[y] - picks[x]; })[0];
    return { right: right, n: list.length, unsure: unsure, wrong: top === undefined ? null : { text: q.choices[+top], count: picks[top] } };
  };
  var lessonTitle = function (lid) { var L = DATA.lessons[lid]; return L ? L.number + '. ' + L.title : lid; };
  var byStd = {}, order = [];
  var questions = D.questions.map(function (q, i) {
    var a = tally(q, 'pre'), b = tally(q, 'post');
    var st = byStd[q.standard];
    if (!st) { st = byStd[q.standard] = { code: q.standard, text: (DATA.dlcs_text || {})[q.standard] || '', items: 0, pre: [0, 0], post: [0, 0], lessons: {} }; order.push(q.standard); }
    st.items++; st.pre[0] += a.right; st.pre[1] += a.n; st.post[0] += b.right; st.post[1] += b.n;
    q.lessons.forEach(function (l) { st.lessons[l] = 1; });
    return { n: i + 1, id: q.id, topic: q.topic, standard: q.standard, question: q.question, code: q.code || '', correct: q.choices[q.answer], why: q.why,
             lessons: q.lessons.map(lessonTitle), pre_pct: pct(a.right, a.n), post_pct: pct(b.right, b.n), unsure_pre: a.unsure, unsure_post: b.unsure, wrong_post: b.wrong };
  });
  var standards = order.map(function (k) {
    var st = byStd[k];
    return { code: st.code, text: st.text, items: st.items, pre_pct: pct(st.pre[0], st.pre[1]), post_pct: pct(st.post[0], st.post[1]), lessons: Object.keys(st.lessons).map(lessonTitle) };
  });
  // standards the course teaches but the check has no question for, and standards no lesson in this grade touches
  var taught = {};
  lessonList_().filter(function (L) { return L.grade === grade; }).forEach(function (L) {
    (L.standards_full || []).forEach(function (st) { (taught[st.code] = taught[st.code] || []).push(L.number + '. ' + L.title); });
  });
  var untested = Object.keys(taught).filter(function (k) { return !byStd[k]; }).sort().map(function (k) { return { code: k, text: (DATA.dlcs_text || {})[k] || '', lessons: taught[k] }; });
  var untaught = (DATA.dlcs || []).filter(function (s) { return !taught[s.code]; });
  base.title = D.title;
  base.total = D.questions.length;
  base.students = rows.map(function (r) { return { email: r.email, name: r.name, pre: r.pre, post: r.post }; });
  base.counts = { students: rows.length, pre: takers.pre.length, post: takers.post.length };
  base.questions = questions;
  base.standards = standards;
  base.untested = untested;
  base.untaught = untaught;
  base.strands = DATA.dlcs_strands || {};
  base.generated = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return base;
}
