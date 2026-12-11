/* =========================================================
   简历渲染（页面预览与 PDF 打印页共用同一份数据与结构）
   ========================================================= */
(function () {
  'use strict';

  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function brief(s) {
    var t = (s || '').split('。')[0];
    return t.length > 54 ? t.slice(0, 54) + '…' : t + '。';
  }

  function renderResume(container) {
    var D = window.PORTFOLIO;
    if (!D || !container) return;
    var p = D.profile;
    var c = D.contact;
    container.innerHTML = '';

    /* --- 页头 --- */
    var head = h('div', 'paper__head');
    var left = h('div', 'paper__id');
    left.appendChild(h('h1', 'paper__name', p.name));
    left.appendChild(h('p', 'paper__role', p.role));
    head.appendChild(left);

    var lines = [];
    if (c.phone) lines.push('电话　' + c.phone);
    if (c.email) lines.push('邮箱　' + c.email);
    if (c.wechat) lines.push('微信　' + c.wechat);
    if (c.city) lines.push('所在地　' + c.city);
    var right = h('div', 'paper__contact');
    right.innerHTML = lines.map(function (l) { return '<div>' + l + '</div>'; }).join('');
    head.appendChild(right);
    container.appendChild(head);

    /* --- 求职意向（一行，不占标题） --- */
    container.appendChild(h('p', 'paper__intent',
      '求职意向：人工智能训练师 / AI 数据标注 / 短视频剪辑（AI 内容方向），可接受从基础标注、剪辑助理做起。'));

    /* --- 概述 --- */
    container.appendChild(h('h4', null, '个人概述'));
    container.appendChild(h('p', null,
      '机器人工程工科背景，2026 年毕业，同期完成人工智能训练师培训。' +
      '短视频为自学剪映，能独立完成素材整理、粗剪精剪、字幕、转场配乐与封面制作，' +
      '内容集中在三农与地方特产方向。另具备 AI 短剧全流程经验：写剧本、拆分镜，' +
      '用豆包逐镜生成画面，再剪成有情绪线的成品。'));

    /* --- 专业技能 --- */
    container.appendChild(h('h4', null, '专业技能'));
    var sk = document.createElement('ul');
    D.skills.forEach(function (s) {
      var li = document.createElement('li');
      li.appendChild(h('b', null, s.title + '：'));
      li.appendChild(document.createTextNode(s.desc));
      sk.appendChild(li);
    });
    container.appendChild(sk);

    /* --- 作品 --- */
    container.appendChild(h('h4', null, '精选作品'));
    var pj = document.createElement('ul');
    D.projects.forEach(function (pr) {
      var li = document.createElement('li');
      li.appendChild(h('b', null, pr.title));
      li.appendChild(document.createTextNode('（' + pr.type + '，' + pr.duration + '）——' + pr.role + '。' + brief(pr.summary)));
      pj.appendChild(li);
    });
    container.appendChild(pj);

    /* --- 教育背景 --- */
    if (D.education && D.education.length) {
      container.appendChild(h('h4', null, '教育背景'));
      D.education.forEach(function (e) {
        var job = h('div', 'paper__job');
        var t = h('div', 'paper__job-t');
        t.appendChild(h('b', null, e.org || ''));
        t.appendChild(h('span', null, e.period || ''));
        job.appendChild(t);
        if (e.title) job.appendChild(h('p', 'paper__job-s', e.title));
        if (e.desc) job.appendChild(h('p', null, e.desc));
        container.appendChild(job);
      });
    }

    /* --- 培训经历 --- */
    if (D.experience && D.experience.length) {
      container.appendChild(h('h4', null, '培训经历'));
      D.experience.forEach(function (e) {
        var job = h('div', 'paper__job');
        var t = h('div', 'paper__job-t');
        t.appendChild(h('b', null, e.org || ''));
        t.appendChild(h('span', null, e.period || ''));
        job.appendChild(t);
        if (e.title) job.appendChild(h('p', 'paper__job-s', e.title));
        if (e.desc) job.appendChild(h('p', null, e.desc));
        container.appendChild(job);
      });
    }

    /* --- 证书 / 软件 --- */
    var half = h('div', 'paper__two');

    var colA = h('div');
    colA.appendChild(h('h4', null, '证书与语言'));
    var certs = h('ul');
    (D.certs || []).forEach(function (n) { certs.appendChild(h('li', null, n)); });
    colA.appendChild(certs);

    var colB = h('div');
    colB.appendChild(h('h4', null, '使用软件'));
    var tools = h('div', 'paper__tools');
    (D.software || []).forEach(function (s) { tools.appendChild(h('span', 'paper__tag', s.name)); });
    colB.appendChild(tools);

    half.appendChild(colA);
    half.appendChild(colB);
    container.appendChild(half);

    if (D.evaluation && D.evaluation.length) {
      container.appendChild(h('h4', null, '自我评价'));
      var ev = h('ul');
      D.evaluation.forEach(function (t) { ev.appendChild(h('li', null, t)); });
      container.appendChild(ev);
    }

    container.appendChild(h('p', 'paper__foot',
      '本简历中的作品、教育与培训经历、证书均来自本人真实信息，未标注的内容为本人暂未提供。'));
  }

  window.renderResumeData = renderResume;
})();
