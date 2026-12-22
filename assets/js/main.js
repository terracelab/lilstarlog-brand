// 출시 알림을 받을 주소. 비어 있으면 메일 앱을 열어 CONTACT_EMAIL로 신청을 보낸다.
// 주소를 넣으면 { contact } 를 JSON으로 POST 하고, 2xx를 받았을 때만 "신청했어요"를 띄운다.
const NOTIFY_ENDPOINT = '';
const CONTACT_EMAIL = 'info@terracelab.co.kr';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^(?:\+?82|0)1[016789]\d{7,8}$/;
const isContact = (v) => EMAIL.test(v) || PHONE.test(v.replace(/[\s()-]/g, ''));

document.querySelectorAll('[data-notify]').forEach((form) => {
  const input = form.elements.contact;
  const button = form.querySelector('button');
  const msg = form.querySelector('.notify-msg');
  const say = (state, text) => {
    msg.dataset.state = state;
    msg.textContent = text;
    if (state === 'error') input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  };

  input.addEventListener('input', () => { if (msg.dataset.state === 'error') say('', ''); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const contact = input.value.trim();
    if (!isContact(contact)) {
      say('error', '휴대폰 번호나 이메일을 다시 확인해 주세요.');
      input.focus();
      return;
    }

    if (!NOTIFY_ENDPOINT) {
      const subject = encodeURIComponent('꼬마별 출시 알림 신청');
      const body = encodeURIComponent(`꼬마별이 나오면 알려 주세요.\n받을 연락처: ${contact}`);
      location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      say('info', `메일 앱에서 보내기를 누르면 신청이 끝나요. 메일 앱이 열리지 않으면 ${CONTACT_EMAIL}로 알려 주세요.`);
      return;
    }

    button.disabled = true;
    try {
      const res = await fetch(NOTIFY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ contact }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      say('done', '신청했어요. 꼬마별이 나오면 가장 먼저 알려 드릴게요.');
    } catch {
      say('error', '신청을 보내지 못했어요. 잠시 뒤에 다시 눌러 주세요.');
    } finally {
      button.disabled = false;
    }
  });
});

// 떠 있는 단추: 첫 화면을 지나면 "맨 위로", 신청 칸도 바닥도 안 보일 때만 "출시 알림 받기"
const fab = document.querySelector('.fab');
const seen = { top: true, join: false, foot: false };
const sections = new IntersectionObserver((entries) => {
  entries.forEach((en) => { seen[en.target.id] = en.isIntersecting; });
  fab.classList.toggle('show-up', !seen.top);
  fab.classList.toggle('show-cta', !seen.top && !seen.join && !seen.foot);
});
sections.observe(document.getElementById('top'));
sections.observe(document.getElementById('join'));
sections.observe(document.getElementById('foot'));

// 휴대폰 목업: 화면에 들어오면 처음부터 재생하고 나가면 멈춘다
const players = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) { target.classList.remove('dc-play'); return; }
    if (target.classList.contains('dc-play')) return;
    target.getAnimations({ subtree: true }).forEach((a) => { a.currentTime = 0; });
    target.classList.add('dc-play');
  });
}, { threshold: 0.4 });
document.querySelectorAll('.kb-anim, .ke-anim, .kc-anim, .kt-anim').forEach((el) => players.observe(el));
