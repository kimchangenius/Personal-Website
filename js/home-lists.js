// 홈 화면의 Projects / Selected Publications 목록을 전체 페이지에서 가져옵니다.
// 항목은 projects.html, publications.html에서만 관리하면 됩니다. (위에 있는 항목이 최신)
// 표시 개수는 index.html의 data-limit 값으로 바꿉니다.
// 주의: fetch를 쓰므로 파일을 더블클릭해서 열면 목록이 보이지 않습니다. (로컬 서버 필요)
(function () {
  document.querySelectorAll('[data-source]').forEach(function (box) {
    fetch(box.dataset.source)
      .then(function (res) {
        if (!res.ok) throw new Error(res.status);
        return res.text();
      })
      .then(function (html) {
        var page = new DOMParser().parseFromString(html, 'text/html');
        var items = page.querySelectorAll(box.dataset.item);
        Array.prototype.slice.call(items, 0, Number(box.dataset.limit))
          .forEach(function (item) {
            box.appendChild(document.importNode(item, true));
          });
      })
      .catch(function (err) {
        // 실패해도 아래의 "View all" 링크로 전체 목록을 볼 수 있습니다.
        console.error('목록을 불러오지 못했습니다: ' + box.dataset.source, err);
      });
  });
})();
