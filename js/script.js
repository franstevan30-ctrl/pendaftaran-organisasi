$(function () {
  const KUNCI = "pendaftarHima";
  let data = [];
  try { data = JSON.parse(localStorage.getItem(KUNCI)) || []; } catch (e) {}

  function validasi($el) {
    const id = $el.attr("id"), v = $el.val().trim();
    let pesan = "";
    if (!v) pesan = "Kolom ini wajib diisi.";
    else if (id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) pesan = "Format email salah. Contoh: nama@mail.com";
    else if (id === "nim" && !/^\d{5,15}$/.test(v)) pesan = "NIM harus 5–15 angka.";
    else if (id === "nim" && data.some(d => d.nim === v)) pesan = "NIM sudah terdaftar.";
    $el.toggleClass("salah", !!pesan).siblings("small").text(pesan);
    return !pesan;
  }

  function simpan() {
    try { localStorage.setItem(KUNCI, JSON.stringify(data)); return true; }
    catch (e) { return false; }
  }

  function tampilkan() {
    const $isi = $("#isiTabel").empty();
    if (!data.length) $isi.append('<tr><td colspan="6">Belum ada pendaftar.</td></tr>');
    data.forEach(d => {
      const $tr = $("<tr>");
      // .text() mencegah input pengguna dijalankan sebagai HTML (XSS)
      [d.nama, d.nim, d.email, d.prodi, d.alasan].forEach(v => $("<td>").text(v).appendTo($tr));
      $tr.append($("<td>").append($("<button>").addClass("hapus").attr("data-nim", d.nim).text("Hapus")));
      $isi.append($tr);
    });
  }

  const $input = $("#formDaftar").find("input, select, textarea");
  $input.on("focus", function () { $(this).addClass("aktif"); })
    .on("blur", function () { $(this).removeClass("aktif"); validasi($(this)); })
    .on("keyup change", function () { if ($(this).hasClass("salah")) validasi($(this)); });

  $("#formDaftar").on("submit", function (e) {
    e.preventDefault();
    let valid = true;
    $input.each(function () { if (!validasi($(this))) valid = false; });
    $("#notif").text("");
    if (!valid) { $input.filter(".salah").first().trigger("focus"); return; }
    const baru = {};
    $input.each(function () { baru[this.id] = $(this).val().trim(); });
    data.push(baru);
    const tersimpan = simpan();
    tampilkan();
    this.reset();
    $("#notif").text("Pendaftaran berhasil! Terima kasih, " + baru.nama + "." + (tersimpan ? "" : " (Data tidak tersimpan permanen.)"));
  });

  // delegasi event untuk tombol yang dibuat secara dinamis
  $("#isiTabel").on("click", ".hapus", function () {
    if (!confirm("Hapus data ini?")) return;
    const nim = String($(this).attr("data-nim"));
    data = data.filter(d => d.nim !== nim);
    simpan(); tampilkan();
  });

  $("#btnCsv").on("click", function () {
    const aman = v => '"' + (/^[=+\-@]/.test(v) ? "'" : "") + v.replace(/"/g, '""') + '"';
    const baris = [["Nama","NIM","Email","Prodi","Alasan"]]
      .concat(data.map(d => [d.nama, d.nim, d.email, d.prodi, d.alasan]));
    const blob = new Blob([baris.map(b => b.map(aman).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "pendaftar.csv"; a.click();
  });

  $("#btnMenu").on("click", function () {
    const buka = $("#menu").toggleClass("buka").hasClass("buka");
    $(this).attr("aria-expanded", buka);
  });
  $("#menu a").on("click", () => $("#menu").removeClass("buka"));

  tampilkan();
});
