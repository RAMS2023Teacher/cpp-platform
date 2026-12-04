// ---------------------------------------------------------------- pages
// Every page is one doGet: ?p=/lessons/dodge-the-drop. The server sends data; client/pages.js and
// client/lesson.js draw the page in the browser.

function doGet(e) {
  var problems = installProblems_();
  if (problems.length) return plainPage_('RoboCode Academy needs a fix', '<h1>RoboCode Academy isn\'t installed correctly yet</h1><ul><li>' +
    problems.map(escapeHtml_).join('</li><li>') + '</li></ul><p>Fix the files above in the Apps Script editor, save, then deploy a ' +
    '<b>new version</b> (Deploy → Manage deployments → ✏️ → Version: New version). The steps are in INSTALL.md.</p>');
  var me = whoIs_();
  var path = String((e && e.parameter && e.parameter.p) || '/');
  var page;
  try {
    if (!me.email) page = { name: 'error', title: 'Sign in', data: { message: 'Open RoboCode Academy while signed in to your school Google account.' } };
    else page = me.teacher ? teacherPage_(path) : studentPage_(me, path);
  } catch (err) {
    var busy = /^BUSY/.test((err && err.message) || '');
    page = { name: 'error', title: busy ? 'Busy' : 'Problem', data: { message: busy ? 'Maker Lab is very busy right now. Your work is safe. This page will try again in a few seconds.' : (err && err.message) || 'Something went wrong.', retry: busy } };
  }
  page.path = path;
  return render_(me, page);
}

function studentPage_(me, path) {
  var rec = loadStudent_(me.email), cfg = config_();
  var listed = rosterName_(cfg, me.email);
  if (listed && (!rec || !rec.name)) {          // on a Google Classroom roster: no join page, use the Classroom name
    rec = rec || newStudent_(me.email);
    rec.name = listed;
    saveStudent_(rec);
  }
  if (!rec || !rec.name || !studentClassIds_(rec, cfg).length) return { name: 'join', title: 'Join your class', data: { name: rec ? rec.name : '' } };
  var rewards = syncRewards_(rec, cfg);
  if (rewards.xp_gained) saveStudent_(rec);
  var level = levelInfo_(rec.xp || 0), base = { level: level, avatar: avatarOf_(rec), rewards: rewards, name: rec.name,
                                                arcade_state: arcadeState_(rec, cfg), spendable: spendable_(rec) };
  var m;
  if (path === '/' || path === '/dashboard') return { name: 'dashboard', title: 'Home', data: merge_(base, dashboardData_(rec, cfg)) };
  var grade = gradeOf_(rec, cfg);
  if (path === '/lessons') return { name: 'catalog', title: 'Lessons', data: merge_(base, catalogData_(rec, grade)) };
  if (path === '/map') return { name: 'map', title: 'Skill tree', data: merge_(base, { map: mapData_(rec, assignedIds_(rec, cfg), grade) }) };
  if (path === '/check') return { name: 'check', title: 'Unit check', data: merge_(base, { check: diagGet() }) };
  if (path === '/arena') return { name: 'arena', title: 'Circuit City Arena', data: merge_(base, { arena: arenaPage_(rec, cfg) }) };
  if (path === '/me') return { name: 'profile', title: 'My robot', data: merge_(base, profileData_(rec)) };
  if (path === '/arcade') return { name: 'arcade', title: 'Robot Rush', data: merge_(base, arcadeData_(rec, cfg, false)) };
  if (path === '/help') return { name: 'help', title: 'Help', data: merge_(base, { apps: apps_() }) };
  if ((m = /^\/lessons\/([\w-]+)$/.exec(path))) return lessonPage_(m[1], rec, cfg, base, false);
  return { name: 'error', title: 'Not found', data: { message: "We couldn't find that page." } };
}

function teacherPage_(path) {
  var cfg = config_(), m, base = { teacher: true };
  if (path === '/' || path === '/teacher') backupStep_(1500);
  if (path === '/' || path === '/teacher') return { name: 'teacher-home', title: 'My classes', data: merge_(base, merge_(teacherHome(), {
    tab_icons: TAB_ICONS_.map(function (t) { return { id: t[0], label: t[2] }; }), tab_icon: cfg.tab_icon || 'logo', tab_icon_url: faviconUrl_(),
    logo_refused: !!PropertiesService.getScriptProperties().getProperty('logo:refused') })) };
  if ((m = /^\/teacher\/classes\/(\w+)$/.exec(path))) return { name: 'classroom', title: 'Class', data: merge_(base, merge_(gradebook(m[1]), { course: courseCards_(null, gradeOfClass_(cfg.classes[m[1]])), arcade: arcadeTeacher_(cfg, m[1]),
      grades: gradeList_(), grade: gradeOfClass_(cfg.classes[m[1]]), arena: arenaData_(cfg, m[1], null, true) })) };
  if ((m = /^\/teacher\/classes\/(\w+)\/students\/(.+)$/.exec(path))) return { name: 'student', title: 'Student', data: merge_(base, studentDetail(m[1], decodeURIComponent(m[2]))) };
  if (path === '/teacher/google-import') return { name: 'gc-import', title: 'Import from Google Classroom', data: merge_(base, classroomImportData_()) };
  if ((m = /^\/teacher\/classes\/(\w+)\/screen$/.exec(path))) {
    if (!cfg.classes[m[1]]) throw new Error('No such class.');
    return { name: 'screen', title: 'Class display', bodyClass: 'screen-page', mainClass: 'screen-main',
             data: merge_(base, { cls: { id: m[1], name: cfg.classes[m[1]].name }, units: screenUnits_() }) };
  }
  if ((m = /^\/teacher\/classes\/(\w+)\/growth$/.exec(path))) return { name: 'growth', title: 'Pre and post check', data: merge_(base, { report: diagReport(m[1]) }) };
  if ((m = /^\/teacher\/classes\/(\w+)\/arena$/.exec(path))) {
    if (!cfg.classes[m[1]]) throw new Error('No such class.');
    return { name: 'board', title: 'Circuit City Leaderboard', bodyClass: 'screen-page board-page', mainClass: 'screen-main', data: merge_(base, { board: arenaBoard_(cfg, m[1], '') }) };
  }
  if ((m = /^\/teacher\/classes\/(\w+)\/google-classroom$/.exec(path))) return { name: 'google', title: 'Google Classroom', data: merge_(base, gradebook(m[1])) };
  if (path === '/arcade') return { name: 'arcade', title: 'Robot Rush', data: merge_(base, merge_(arcadeData_(null, cfg, true), { avatar: DATA.default_avatar })) };
  if ((m = /^\/teacher\/feedback(?:\/(\w+))?$/.exec(path))) return { name: 'feedback', title: 'Lesson feedback', data: merge_(base, feedbackReport(m[1])) };
  if (path === '/teacher/standards') return { name: 'standards', title: 'Standards', data: merge_(base, standardsData_()) };
  if (path === '/teacher/videos') return { name: 'videos', title: 'Videos', data: merge_(base, { course: courseCards_(null, 0), urls: cfg.videos, grades: gradeList_() }) };
  if (path === '/lessons') return { name: 'catalog', title: 'Lessons', data: merge_(base, catalogData_(null, 0)) };
  if (path === '/help') return { name: 'help', title: 'Help', data: merge_(base, { apps: apps_() }) };
  if ((m = /^\/map(?:\/(\d))?$/.exec(path))) {
    var g = cleanGrade_(m[1]), map = mapData_(null, {}, g);
    map.nodes.forEach(function (n) { if (!n.soon) n.state = 'open'; });
    return { name: 'map', title: 'Skill tree', data: merge_(base, { map: map, grades: gradeList_(), grade: g }) };
  }
  if ((m = /^\/lessons\/([\w-]+)$/.exec(path))) return lessonPage_(m[1], null, cfg, base, true);
  return { name: 'error', title: 'Not found', data: { message: "We couldn't find that page." } };
}

function classroomImportData_() {
  try { return classroomCourses(); } catch (e) {
    return { courses: [], classes: [], problem: e.message + (/permission/i.test(e.message) ? ' To fix it: in the Apps Script editor run resetPermissions, then run checkInstall and tick "Select all" on Google\'s permission screen.' : '') };
  }
}

function merge_(a, b) {
  var out = {};
  Object.keys(a).forEach(function (k) { out[k] = a[k]; });
  Object.keys(b).forEach(function (k) { out[k] = b[k]; });
  return out;
}

/** Every lesson in the course plan, written or not ("soon"), with the student's progress. */
function courseCards_(rec, grade) {
  return courseFor_(grade).map(function (c) {
    var L = DATA.lessons[c.id], p = rec && L ? rec.progress[c.id] : null;
    return { id: c.id, number: c.number, title: c.title, icon: c.icon, color: c.color, python: c.python, hardware: c.hardware, grade: c.grade,
             tagline: L ? L.tagline : '', minutes: L ? L.minutes : 0, soon: !L,
             pct: L && p ? percent_(p, L) : 0, stage: L ? currentStage_(L, p) : 'mission', stars: L ? lessonStars_(L, p) : 0 };
  });
}

function catalogData_(rec, grade) { return { course: courseCards_(rec, grade), grades: gradeList_(), grade: grade || 0 }; }

function stageName_(stage) {
  var st = STAGES_.filter(function (s) { return s[0] === stage; })[0];
  return st ? st[1] : 'Done';
}

function dashboardData_(rec, cfg) {
  var classes = studentClassIds_(rec, cfg), grade = gradeOf_(rec, cfg), all = courseCards_(rec, 0), byId = {};
  all.forEach(function (c) { byId[c.id] = c; });
  var cards = all.filter(function (c) { return c.grade === grade; });
  var today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  var rows = cfg.assignments.filter(function (a) { return classes.indexOf(a.class_id) >= 0 && DATA.lessons[a.lesson_id]; })
    .sort(function (a, b) { return (a.due || '9999') < (b.due || '9999') ? -1 : (a.due || '9999') > (b.due || '9999') ? 1 : 0; })
    .map(function (a) {
      var c = byId[a.lesson_id];
      return { lesson: c, class_name: cfg.classes[a.class_id].name, due: a.due, note: a.note, pct: c.pct,
               overdue: !!(a.due && a.due < today && c.pct < 100), feedback: !!((cfg.feedback[rec.email] || {})[a.lesson_id]) };
    });
  var done = cards.filter(function (c) { return !c.soon && c.pct === 100; }).length;
  var myCid = classes[classes.length - 1], myTeam = myCid ? teamOfStudent_(cfg, myCid, rec.email) : null;
  var myClass = myCid ? cfg.classes[myCid] : null, myDiag = ((rec.diag || {})[String(grade)]) || {}, dOpen = (myClass && myClass.diag_open) || '';
  var check = !diagOf_(grade) ? null : { open: dOpen && !myDiag[dOpen] ? dOpen : '', open_name: DIAG_WHICH_[dOpen] || '', taken: !!(myDiag.pre || myDiag.post) };
  return { check: check, team: myTeam ? teamArt_({ name: myTeam.name, mascot: myTeam.mascot, shape: myTeam.shape, color: myTeam.color, motto: myTeam.motto || '' }) : null, rows: rows, next_up: nextUp_(rec, rows, cards, byId), badges: badgeList_(rec), done: done, grade_name: DATA.grades[String(grade)],
           total: cards.length, classes: classes.map(function (c) { return cfg.classes[c].name; }) };
}

/** One clear thing to do: the lesson they were last working on, else the next assignment, else the next lesson. */
function nextUp_(rec, rows, cards, byId) {
  var pick = function (verb, c) { return { verb: verb, lesson: c, stage: stageName_(c.stage) }; };
  var started = Object.keys(rec.progress).filter(function (l) { return DATA.lessons[l]; })
    .sort(function (a, b) { return String(rec.progress[b].updated_at || '').localeCompare(String(rec.progress[a].updated_at || '')); });
  for (var i = 0; i < started.length; i++) if (byId[started[i]] && byId[started[i]].pct < 100) return pick('Keep going', byId[started[i]]);
  for (var j = 0; j < rows.length; j++) if (rows[j].pct < 100) return pick('Start', rows[j].lesson);
  for (var k = 0; k < cards.length; k++) if (!cards[k].soon && cards[k].pct < 100) return pick('Start', cards[k]);
  return null;
}

function profileData_(rec) {
  return { badges: badgeList_(rec), history: rec.xp_log || [], catalog: avatarCatalog_(rec, false),
           parts: DATA.avatar_parts, levels: DATA.levels, xp_table: DATA.xp, xp_labels: DATA.labels };
}

/** The lesson as the browser gets it: no quiz answers (they're checked on the server), and simulator
 *  solutions only for the teacher. */
function publicLesson_(L, teacher) {
  var v = JSON.parse(JSON.stringify(L));
  v.quiz = L.quiz.map(function (q) { return { question: q.question, choices: q.choices }; });
  delete v.teacher_notes;
  if (!teacher) v.build.forEach(function (s) { if (s.sim) delete s.sim.solution; });
  var shot = function (pic) { if (pic && pic.shot) { pic.src = DATA.shots[pic.shot]; delete pic.shot; } };   // screenshots are stored once
  shot(v.mission.picture);
  v.build.forEach(function (s) { shot(s.picture); });
  return v;
}
function hasSim_(L) { return L.build.some(function (s) { return !!s.sim; }); }

function lessonPage_(lid, rec, cfg, base, teacher) {
  var L = DATA.lessons[lid];
  var c = DATA.course_by_id[lid];
  if (!L) return { name: 'error', title: 'Coming soon', data: merge_(base, { message: c ? '"' + c.title + '" is coming soon.' : "We couldn't find that lesson." }) };
  if (rec && !teacher && L.grade !== gradeOf_(rec, cfg) && !rec.progress[lid]) {
    return { name: 'error', title: 'Another grade', data: merge_(base, { message: '"' + L.title + '" is a lesson for another grade. Pick one from your Lessons page.' }) };
  }
  var p = rec ? rec.progress[lid] || null : null;
  var state = p ? JSON.parse(JSON.stringify(p)) : newProgress_();
  if (p && p.quiz_answers) state.quiz_results = gradeQuiz_(L, p.quiz_answers);
  return { name: 'lesson', title: L.title, mainClass: 'lesson-main',
           editor: hasSim_(L),
           data: merge_(base, { lesson: publicLesson_(L, teacher), state: state, stage: currentStage_(L, p), stages: stagesDone_(L, p),
                                lesson_xp: rec ? lessonXp_(rec, lid) : 0, xp_possible: possibleXp_(L), stars: lessonStars_(L, p),
                                pct: percent_(p, L), feedback: rec ? ((cfg.feedback[rec.email] || {})[lid] || '') : '',
                                video: embedInfo_(cfg.videos[lid]), apps: apps_(), help: rec ? !!helpGet_(rec.email) : false, my_fb: myFeedback_(rec, lid),
                                key: teacher ? { quiz: L.quiz.map(function (q) { return q.choices[q.answer]; }), notes: L.teacher_notes || '',
                                                 standards: L.standards_full || [] } : null }) };
}

/** The other apps students use, each opened in its own tab. */
function apps_() { return { makecode: DATA.makecode_url, vexcode: DATA.vexcode_url, cad: DATA.cad_url || '' }; }

function standardsData_() {
  return { grades: gradeList_(), lessons: lessonList_().map(function (L) { return { id: L.id, number: L.number, grade: L.grade, title: L.title, standards: L.standards_full || [] }; }) };
}

/** Same rules as before: YouTube, Google Drive, Vimeo, or a direct video file. */
function embedInfo_(url) {
  if (!url || !/^https:\/\//.test(url)) return null;
  var m;
  if ((m = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,20})/.exec(url)))
    return { kind: 'iframe', src: 'https://www.youtube-nocookie.com/embed/' + m[1] };
  if ((m = /^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/.exec(url))) return { kind: 'iframe', src: 'https://drive.google.com/file/d/' + m[1] + '/preview' };
  if ((m = /^https:\/\/(?:www\.)?vimeo\.com\/(\d+)/.exec(url))) return { kind: 'iframe', src: 'https://player.vimeo.com/video/' + m[1] };
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(url)) return { kind: 'video', src: url };
  return { kind: 'link', src: url };
}

// ---------------------------------------------------------------- install check
function escapeHtml_(s) {
  return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
}

/** Every pasted Script file must be there, complete (its last line sets its stamp), and from the same build. */
function installProblems_() {
  var out = [], stamps = typeof BUILD_STAMPS === 'undefined' ? {} : BUILD_STAMPS;
  Object.keys(BUILD_EXPECT).forEach(function (key) {
    var got = stamps[key], name = key + '.gs';
    if (!got) out.push(name + ' is missing or was cut short while pasting. Add it as a Script file named "' + key + '" and paste all of it.');
    else if (got !== BUILD_EXPECT[key]) out.push(name + ' is from a different version than Code.gs. Paste the new ' + name + '.');
  });
  return out;
}

/** Run this from the editor (choose checkInstall, press Run) to check everything; the result is in the log. */
/** Run this from the editor if Google never asked for a permission the site needs (for example Google Classroom).
 *  Google lets you allow only some permissions; this asks again for any that are missing. If nothing pops up,
 *  it forgets every permission, so the next Run (checkInstall) asks for all of them: tick "Select all". */
function allowAccess() {
  if (typeof ScriptApp.requireAllScopes === 'function') {
    ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
    return 'Every permission in appsscript.json is allowed. Now run checkInstall.';
  }
  ScriptApp.invalidateAuth();
  return 'Permissions were reset. Run checkInstall now and allow everything Google asks for.';
}

/** Forgets every permission this project was given, so the next Run asks for all of them again. */
function resetPermissions() {
  ScriptApp.invalidateAuth();
  return 'Permissions were reset. Run checkInstall now, and on Google\'s screen tick "Select all" before Continue.';
}

function checkInstall() {
  try { if (typeof ScriptApp.requireAllScopes === 'function') ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL); } catch (e) { /* the lines below say what is missing */ }
  var lines = [], ok = function (good, text) { lines.push((good ? '✅ ' : '❌ ') + text); };
  var problems = installProblems_();
  ok(!problems.length, problems.length ? 'Files: ' + problems.join(' | ') : 'All ' + BUILD_FILES.length + ' files are pasted, complete, and match (Code.gs ' + BUILD_ID + ')');
  try {
    ['styles', 'app'].forEach(function (k) { if (asset_(k).length < 1000) throw new Error(k + ' is empty'); });
    ok(true, 'The site\'s styles and code unpack');
  } catch (e) { ok(false, 'Assets.gs: ' + e.message); }
  try { ok(Object.keys(DATA.lessons).length > 0, Object.keys(DATA.lessons).length + ' lessons in Data.gs'); } catch (e) { ok(false, 'Data.gs: ' + e.message); }
  try { studentFolder_(); ok(true, 'Drive folder "' + DATA_FOLDER + '" is ready'); } catch (e) { ok(false, 'Drive folder: ' + e.message + ' (run setup)'); }
  try { var icon = faviconUrl_(); ok(true, 'Tab icon: ' + icon); } catch (e) { ok(false, 'Tab icon: ' + e.message); }
  try { config_(); ok(true, 'Settings file reads'); } catch (e) { ok(false, 'Settings: ' + e.message); }
  try { ok(true, 'Google Classroom: ' + classroomCoursesRaw_().length + ' active classes you teach'); }
  catch (e) { ok(false, 'Google Classroom: ' + e.message + (/permission/i.test(e.message) ? ' → Run resetPermissions, then run checkInstall again and tick "Select all" on Google\'s permission screen.' : '')); }
  try { ok(ScriptApp.getService().isEnabled(), 'Web app is deployed: ' + ScriptApp.getService().getUrl()); } catch (e) { ok(false, 'Deployment: ' + e.message); }
  var report = lines.join('\n');
  Logger.log(report);
  return report;
}

function plainPage_(title, body) {
  return withIcon_(HtmlService.createHtmlOutput('<!doctype html><html><head><base target="_top"><meta charset="utf-8"></head>' +
    '<body style="font:16px/1.5 system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;color:#12283f">' + body + '</body></html>')
    .setTitle(title));
}

// ---------------------------------------------------------------- the HTML around every page
/** The site's CSS and JavaScript, stored gzip-compressed in Assets.gs. */
var ASSET_CACHE_ = {};
function asset_(name) {
  if (ASSET_CACHE_[name] !== undefined) return ASSET_CACHE_[name];
  var blob = Utilities.newBlob(Utilities.base64Decode(ASSETS_GZ[name]), 'application/x-gzip');
  return (ASSET_CACHE_[name] = JSON.parse(Utilities.ungzip(blob).getDataAsString('UTF-8')));
}

/** Text as web-safe base64: only letters, digits, - and _, so Apps Script can't mistake any of it for a comment. */
function safe64_(text) {
  return Utilities.base64EncodeWebSafe(Utilities.newBlob(text, 'text/plain').getBytes()).replace(/=+$/, '');
}

// Apps Script strips // and /* comments from <script> blocks, without noticing when they're inside strings.
// So the page gets exactly two tiny scripts written with no slashes at all, and all real code and data
// travel as safe64 text that the loader decodes and runs.
var CRASH_SCRIPT_ = '<script>window.addEventListener("error",function(e){var b=document.getElementById("ml-crash");' +
  'if(!b){b=document.createElement("div");b.id="ml-crash";b.style.cssText="position:fixed;left:8px;right:8px;bottom:8px;' +
  'z-index:9999;background:#fde2e2;color:#7a1010;border:2px solid #b32626;border-radius:10px;padding:10px 14px;' +
  'font:14px system-ui,sans-serif;white-space:pre-wrap";(document.body||document.documentElement).appendChild(b);' +
  'b.textContent="Something went wrong on this page. Please send this to your teacher:"}' +
  'b.textContent+=String.fromCharCode(10)+(e.message||"error")+(e.lineno?" (line "+e.lineno+")":"")});</script>';
var LOADER_SCRIPT_ = '<script>(function(){var t=document.getElementById("ml-code");' +
  'function d(s){var b=atob(s.split("-").join("+").split("_").join(String.fromCharCode(47)));' +
  'var u=new Uint8Array(b.length);for(var i=0;i<b.length;i++){u[i]=b.charCodeAt(i)}return new TextDecoder().decode(u)}' +
  'var parts=t.textContent.split(".");for(var j=0;j<parts.length;j++){if(!parts[j])continue;' +
  'var s=document.createElement("script");s.textContent=d(parts[j]);document.body.appendChild(s)}' +
  'if(window.MLStart){window.MLStart()}})();</script>';

function json_(v) { return JSON.stringify(v).replace(/</g, '\\u003c'); }

// The Arena look's fonts: Barlow Condensed for headings, Barlow for text (system fonts if Google Fonts is blocked). A <link>, not a
// CSS @import, because Apps Script strips "//" inside <style> blocks.
var FONTS_HTML_ = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@500;600;700;800&display=swap">';

function render_(me, page) {
  var nav = me.teacher
    ? [['/', 'My classes'], ['/lessons', 'Lessons'], ['/map', 'Skill tree'], ['/teacher/standards', 'Standards'], ['/teacher/feedback', 'Feedback'], ['/teacher/videos', 'Videos'], ['/arcade', '🎮 Arcade']]
    : [['/', 'Home'], ['/lessons', 'Lessons'], ['/map', 'Skill tree'], ['/arena', 'Arena'], ['/me', 'My robot'], ['/arcade', '🎮 Arcade']];
  var ml = { base: ScriptApp.getService().getUrl(), page: page.name, path: page.path || '/', teacher: me.teacher, preview: previewInfo_(me), nav: nav, data: page.data || {} };
  var globals = page.globals || {}, setup = 'window.ML=' + json_(ml) + ';';
  Object.keys(globals).forEach(function (k) { setup += 'window.' + k + '=' + json_(globals[k]) + ';'; });
  // The code editor and simulator are big, so only lesson pages with a simulator step carry them.
  var code = [safe64_(setup)].concat(page.editor ? [safe64_(asset_('editor'))] : [], [safe64_(asset_('app'))]);
  var out = ['<!doctype html><html lang="en"><head><base target="_top"><meta charset="utf-8">', FONTS_HTML_,
    '<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="csrf-token" content="apps-script">',
    '<style>', asset_('styles'), '</style></head><body class="apps-script ' + (page.bodyClass || '') + '">', CRASH_SCRIPT_,
    '<header class="topbar" id="topbar"></header>',
    '<main class="', page.mainClass || 'container', '" id="main">',
    page.html || '<p class="muted" style="padding:24px">Loading RoboCode Academy…</p><noscript>RoboCode Academy needs JavaScript turned on.</noscript>', '</main>',
    '<footer class="footer">RoboCode Academy · mechanics and C++ with VEX IQ</footer>',
    '<div id="ml-code" hidden>', code.join('.'), '</div>', LOADER_SCRIPT_, '</body></html>'];
  return withIcon_(HtmlService.createHtmlOutput(out.join(''))
    .setTitle((page.title ? page.title + ' · ' : '') + APP_NAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1'));
}
