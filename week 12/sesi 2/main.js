// Memeriksa selector h1, #daftar, #pesan, dan #form-peserta
const judul = document.querySelector("h1");
const daftar = document.querySelector("#daftar");
const pesan = document.querySelector("#pesan");
const form = document.querySelector("#form-peserta");

console.log("Hasil selector h1:", judul);
console.log("Hasil selector #daftar:", daftar);

// Penyimpanan State Web Storage
const KEY = "pswi.peserta.v1";

let peserta = [
    { id: 1, nama: "Rina" },
    { id: 2, nama: "Budi" }
];

let statusPesan = "";
let modeErrorStorage = false;

function setStatus(teks, dariErrorStorage = false) {
    statusPesan = teks;
    modeErrorStorage = dariErrorStorage;
    pesan.textContent = statusPesan;
}

function simpan() {
    try {
        localStorage.setItem(KEY, JSON.stringify(peserta));
        return true;
    } catch (error) {
        console.error("Gagal menyimpan ke localStorage:", error);
        setStatus("Gagal menyimpan perubahan ke penyimpanan lokal.", false);
        return false;
    }
}

function resetKeyLatihan() {
    try {
        localStorage.removeItem(KEY);
        peserta = [];
        berikutnya = 1;
        modeErrorStorage = false;
        setStatus("Key latihan berhasil dihapus.", false);
        render();
        return true;
    } catch (error) {
        console.error("Gagal menghapus key localStorage:", error);
        setStatus("Gagal mereset key latihan.", false);
        return false;
    }
}

// 4. MEMBACA DAN MEMVALIDASI sebelum render awal
try {
    const raw = localStorage.getItem(KEY);
    if (raw !== null) {
        const data = JSON.parse(raw);
        if (
            !Array.isArray(data) ||
            !data.every(
                (p) =>
                    p !== null &&
                    typeof p === "object" &&
                    Number.isInteger(p.id) &&
                    p.id > 0 &&
                    typeof p.nama === "string" &&
                    p.nama.trim().length > 0
            )
        ) {
            throw new Error("Data peserta tidak sesuai");
        }
        peserta = data;
    }
} catch (error) {
    peserta = [];
    setStatus("Data lokal bermasalah. Periksa/reset key latihan.", true);
}

// 5. ID DAN UPDATE
let berikutnya = peserta.reduce((max, p) => Math.max(max, p.id), 0) + 1;

function ubahNama(id, nama) {
    const bersih = String(nama ?? "").trim();
    if (!bersih) {
        setStatus("Nama perubahan tidak boleh kosong", false);
        return false;
    }

    let ditemukan = false;
    peserta = peserta.map((p) => {
        if (p.id === id) {
            ditemukan = true;
            return { ...p, nama: bersih };
        }
        return p;
    });

    if (!ditemukan) {
        setStatus(`Peserta dengan ID \${id} tidak ditemukan`, false);
        return false;
    }

    modeErrorStorage = false;
    if (simpan()) {
        setStatus(`Nama peserta #\${id} diperbarui menjadi "\${bersih}"`, false);
    }
    render();
    return true;
}

function render() {
    daftar.replaceChildren();

    for (const p of peserta) {
        const li = document.createElement("li");

        const namaSpan = document.createElement("span");
        namaSpan.textContent = p.nama;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = "Hapus";
        btn.dataset.id = String(p.id);

        li.append(namaSpan, btn);
        daftar.append(li);
    }

    if (modeErrorStorage && statusPesan) {
        pesan.textContent = statusPesan;
    } else if (statusPesan && !modeErrorStorage) {
        pesan.textContent = statusPesan;
    } else {
        pesan.textContent = peserta.length ? "" : "Belum ada peserta";
    }
}

// TAMBAH PESERTA
form.addEventListener("submit", (event) => {
    event.preventDefault();
    const nama = String(new FormData(form).get("nama") ?? "").trim();

    if (!nama) {
        setStatus("Nama harus diisi", false);
        return;
    }

    modeErrorStorage = false;
    peserta.push({ id: berikutnya++, nama });
    simpan();
    setStatus("", false);
    render();
    form.reset();
});

// DELEGATION DAN PENGUJIAN
daftar.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-id]");
    if (!btn || !daftar.contains(btn)) return;

    const id = Number(btn.dataset.id);
    peserta = peserta.filter((p) => p.id !== id);
    modeErrorStorage = false;
    simpan();
    setStatus("", false);
    render();
});

render();