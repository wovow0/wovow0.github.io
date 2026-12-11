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
    if (c.email) lines.push('邮箱　' + c.email);
    if (c.wechat) lines.push('微信　' + c.wechat);
    if (c.phone) lines.push('电话　' + c.phone);
    if (!lines.length) lines.push('联系方式　补充中');
    var right = h('div', 'paper__contact');
    right.innerHTML = lines.map(function (l) { return '<div>' + l + '</div>'; }).join('');
    head.appendChild(right);
    container.appendChild(head);

    /* --- 概述 --- */
    container.appendChild(h('h4', null, '个人概述'));
    container.appendChild(h('p', null,
      '竖屏短视频后期，负责达人账号的成片交付：从素材整理、结构搭建，到字幕、包装、调色与声音处理。' +
      '内容集中在三农与地方特产方向，能把一句产地话讲清楚，同时保证静音观看也能看懂。' +
      '另具备产品氛围片与影视混剪经验。'));

    /* --- 技能 --- */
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
      li.appendChild(document.createTextNode('（' + pr.type + '，' + pr.duration + '）——' + pr.role + '。' + pr.summary));
      pj.appendChild(li);
    });
    container.appendChild(pj);

    /* --- 经历 --- */
    container.appendChild(h('h4', null, '工作经历'));
    if (D.experience && D.experience.length) {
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
    } else {
      container.appendChild(h('p', 'paper__muted', '工作经历：待补充。'));
    }

    if (D.education && D.education.length) {
      container.appendChild(h('h4', null, '教育背景'));
      D.education.forEach(function (e) {
        var job = h('div', 'paper__job');
        var t = h('div', 'paper__job-t');
        t.appendChild(h('b', null, e.org || ''));
        t.appendChild(h('span', null, e.period || ''));
        job.appendChild(t);
        if (e.title) job.appendChild(h('p', 'paper__job-s', e.title));
        container.appendChild(job);
      });
    }

    /* --- 工具 --- */
    container.appendChild(h('h4', null, '使用软件'));
    var tools = h('div', 'paper__tools');
    D.software.forEach(function (s) { tools.appendChild(h('span', 'paper__tag', s.name)); });
    D.plugins.slice(0, 8).forEach(function (n) { tools.appendChild(h('span', 'paper__tag', n)); });
    container.appendChild(tools);

    container.appendChild(h('p', 'paper__foot',
      '本简历中的作品、技能与工具清单均来自实际交付案例，未标注的内容为本人暂未提供。'));
  }

  window.renderResumeData = renderResume;
})();
