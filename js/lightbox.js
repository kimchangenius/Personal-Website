// 논문 대표 이미지 클릭 시 원본 크기로 확대해서 보여주는 라이트박스
(function () {
  var overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.innerHTML =
    '<button class="lightbox-close" aria-label="Close">&times;</button>' +
    '<img class="lightbox-image" alt="">';
  document.body.appendChild(overlay);

  var img = overlay.querySelector('.lightbox-image');

  function open(src, alt) {
    img.src = src;
    img.alt = alt || '';
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
    img.src = '';
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[data-lightbox]');
    if (link) {
      e.preventDefault();
      var thumb = link.querySelector('img');
      open(link.getAttribute('href'), thumb ? thumb.alt : '');
      return;
    }
    // 이미지 바깥(배경)이나 닫기 버튼 클릭 시 닫기
    if (overlay.classList.contains('is-open') &&
        (e.target === overlay || e.target.closest('.lightbox-close'))) {
      close();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) close();
  });
})();
